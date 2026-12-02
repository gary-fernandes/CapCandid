require "rails_helper"

RSpec.describe "Suivi de candidature", type: :request do
  let(:user) { User.create!(email: "dev@example.test", password: "Ma phrase de test 57") }

  def page_props
    JSON.parse(Nokogiri::HTML(response.body).at_css("#cap-page").text).fetch("props")
  end

  before { post connexion_path, params: { email: user.email, password: "Ma phrase de test 57" } }

  it "enchaîne candidature, entretien, débrief et relance traitée" do
    post candidatures_path, params: { candidature: { entreprise: "Acme", poste: "Dev" } }
    c = user.candidatures.sole
    post candidature_entretiens_path(c), params: { entretien: { format_entretien: "RH", debut: 4.days.ago } }
    expect(c.reload.etape).to eq("En entretien")
    e = c.entretiens.sole
    patch candidature_entretien_path(c, e), params: { entretien: { questions: "Pourquoi Ruby ?", reponse_prevue: Date.yesterday } }
    follow_redirect!
    expect(response.body).to include("Pourquoi Ruby ?")
    get root_path
    expect(page_props.fetch("relances").pluck("id")).to eq([e.id])
    patch candidature_entretien_path(c, e), params: { entretien: { suivi_termine: Date.current } }
    get root_path
    expect(page_props.fetch("relances")).to be_empty
    get candidatures_path, params: { q: "acm", etape: "En entretien" }
    expect(response.body).to include("Acme")
  end

  it "retire les candidatures closes et attend que la date promise soit passée" do
    c = user.candidatures.create!(entreprise: "Acme", poste: "Dev")
    e = c.entretiens.create!(format_entretien: "RH", debut: 3.days.ago, reponse_prevue: Date.current)
    expect(Entretien.a_relancer).to be_empty
    travel 1.day do
      expect(Entretien.a_relancer).to include(e)
      c.update!(etape: "Refus")
      expect(Entretien.a_relancer).to be_empty
    end
  end

  it "affiche une erreur pour un lien d’annonce invalide" do
    post candidatures_path, params: { candidature: { entreprise: "Acme", poste: "Dev", annonce: "lien incorrect" } }
    expect(response).to have_http_status(:unprocessable_entity)
    expect(page_props.fetch("errors")).to be_present
  end
end
