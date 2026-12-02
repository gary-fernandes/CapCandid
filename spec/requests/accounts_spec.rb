require "rails_helper"

RSpec.describe "Comptes et accès", type: :request do
  let(:password) { "Une phrase de test 42" }
  let(:owner) { User.create!(email: "moi@example.test", password: password) }
  let(:other) { User.create!(email: "autre@example.test", password: password) }
  let(:privee) { other.candidatures.create!(entreprise: "Confidentielle", poste: "Dev") }

  it "demande une connexion pour consulter le dashboard ou créer une candidature" do
    get root_path
    expect(response).to redirect_to(connexion_path)
    expect { post candidatures_path, params: { candidature: { entreprise: "Firme", poste: "Dev" } } }
      .not_to change(Candidature, :count)
    expect(response).to redirect_to(connexion_path)
  end

  it "inscrit un compte, normalise son adresse et ferme sa session côté serveur" do
    post inscription_path, params: { user: { email: "  Moi@Example.Test ", password: password, password_confirmation: password } }
    expect(response).to redirect_to(root_path)
    expect(User.sole.email).to eq("moi@example.test")
    get root_path
    expect(response).to have_http_status(:ok)
    expect { delete deconnexion_path }.to change(LoginSession, :count).by(-1)
    get root_path
    expect(response).to redirect_to(connexion_path)
  end

  it "refuse une inscription en double et un mot de passe erroné" do
    owner
    post inscription_path, params: { user: { email: owner.email.upcase, password: password } }
    expect(response).to have_http_status(:unprocessable_entity)
    post connexion_path, params: { email: owner.email, password: "incorrect" }
    expect(response).to have_http_status(:unprocessable_entity)
    expect(LoginSession.count).to eq(0)
  end

  it "isole listes, actions, relances et agenda par compte" do
    privee.update!(action_a_faire: "Rappeler", action_prevue: Date.current)
    privee.entretiens.create!(format_entretien: "RH", debut: 1.day.from_now)
    privee.entretiens.create!(format_entretien: "RH", debut: 3.days.ago, reponse_prevue: Date.yesterday)
    post connexion_path, params: { email: owner.email, password: password }
    [root_path, candidatures_path].each do |path|
      get path
      expect(response).to have_http_status(:ok)
      expect(response.body).not_to include("Confidentielle")
    end
    get candidature_path(privee)
    expect(response).to have_http_status(:not_found)
    patch candidature_path(privee), params: { candidature: { entreprise: "Changé" } }
    expect(response).to have_http_status(:not_found)
    expect(privee.reload.entreprise).to eq("Confidentielle")
    post candidature_entretiens_path(privee), params: { entretien: { format_entretien: "RH", debut: Time.current } }
    expect(response).to have_http_status(:not_found)
  end
end
