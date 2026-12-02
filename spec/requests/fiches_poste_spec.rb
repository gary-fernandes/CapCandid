require "rails_helper"

RSpec.describe "Fiche de poste", type: :request do
  let(:password) { "Une longue phrase de test" }
  let(:user) { User.create!(email: "ia@example.test", password: password) }
  let(:c) { user.candidatures.create!(entreprise: "Iris", poste: "Dev") }
  let(:texte) { "Développer une application en Ruby et maintenir ses tests avec RSpec." }
  let(:path) { candidature_fiche_poste_path(c) }

  before { post connexion_path, params: { email: user.email, password: password } }

  it "enregistre ensemble l’annonce, le résumé et les compétences pour cette candidature" do
    expect(AnalysePoste).to receive(:call).once.and_return(resume_poste: "Développement et tests.", competences_poste: ["Ruby", "RSpec"])
    patch path, params: { texte: texte, revision: 0 }, as: :json
    expect(response).to have_http_status(:ok)
    expect(c.reload.texte_poste).to eq(texte)
    expect(c.competences_poste).to eq(["Ruby", "RSpec"])
    get candidature_path(c)
    page_data = JSON.parse(Nokogiri::HTML(response.body).at_css("#cap-page").text)
    expect(page_data.dig("props", "analyse")).to eq(
      "resume_poste" => "Développement et tests.", "competences_poste" => ["Ruby", "RSpec"]
    )
    patch path, params: { texte: texte, revision: 0 }, as: :json
    expect(response).to have_http_status(:conflict)
  end

  it "conserve le résultat précédent si le moteur ne répond pas" do
    c.update!(texte_poste: "Annonce précédente", resume_poste: "Résumé précédent")
    allow(AnalysePoste).to receive(:call).and_raise(AnalysePoste::Indisponible)
    patch path, params: { texte: texte, revision: 0 }, as: :json
    expect(response).to have_http_status(:service_unavailable)
    expect(c.reload.resume_poste).to eq("Résumé précédent")
  end

  it "refuse les textes vides et les candidatures des autres comptes avant toute analyse" do
    expect(AnalysePoste).not_to receive(:call)
    patch path, params: { texte: " ", revision: 0 }, as: :json
    expect(response).to have_http_status(422)
    autre = User.create!(email: "autre-ia@example.test", password: password)
    privee = autre.candidatures.create!(entreprise: "Privée", poste: "Dev")
    patch candidature_fiche_poste_path(privee), params: { texte: texte, revision: 0 }, as: :json
    expect(response).to have_http_status(:not_found)
  end
end
