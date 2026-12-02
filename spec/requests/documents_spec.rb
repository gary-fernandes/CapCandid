require "rails_helper"

RSpec.describe "Documents d’une candidature", type: :request do
  let(:password) { "Une longue phrase de test" }
  let(:user) { User.create!(email: "docs@example.test", password: password) }
  let(:c) { user.candidatures.create!(entreprise: "Atlas", poste: "Dev") }

  def fichier(nom, contenu = "%PDF-1.4\n%%EOF")
    Rack::Test::UploadedFile.new(StringIO.new(contenu), "application/pdf", original_filename: nom)
  end

  before { post connexion_path, params: { email: user.email, password: password } }

  it "joint un CV dès la création, puis ajoute, remplace et retire les pièces séparément" do
    post candidatures_path, params: { candidature: { entreprise: "Iris", poste: "Dev" }, documents: { cv: fichier("cv.pdf") } }
    fiche = user.candidatures.sole
    expect(response).to redirect_to(fiche)
    post candidature_documents_path(fiche), params: { documents: { lettre: fichier("lettre.pdf") } }
    post candidature_documents_path(fiche), params: { documents: { cv: fichier("cv-v2.pdf") } }
    expect(fiche.pieces_jointes.pluck(:nom)).to contain_exactly("cv-v2.pdf", "lettre.pdf")
    piece = fiche.pieces_jointes.find_by!(categorie: "cv")
    get candidature_document_path(fiche, piece)
    expect(response.body).to eq("%PDF-1.4\n%%EOF")
    expect(response.headers["Content-Disposition"]).to include("attachment", "cv-v2.pdf")
    delete candidature_document_path(fiche, piece)
    expect(fiche.pieces_jointes.sole.nom).to eq("lettre.pdf")
  end

  it "conserve les documents existants si l’un des nouveaux fichiers est invalide" do
    post candidature_documents_path(c), params: { documents: { cv: fichier("initial.pdf") } }
    post candidature_documents_path(c), params: { documents: { cv: fichier("autre.pdf"), lettre: fichier("texte.pdf", "Texte") } }
    expect(response).to have_http_status(422)
    expect(c.pieces_jointes.sole.nom).to eq("initial.pdf")
  end

  it "refuse la lecture via une autre candidature ou un autre compte" do
    autre = User.create!(email: "autre-doc@example.test", password: password)
    privee = autre.candidatures.create!(entreprise: "Privée", poste: "Dev")
    piece = privee.pieces_jointes.create!(categorie: "cv", nom: "prive.pdf", contenu: "%PDF-1.4")
    [c, privee].each do |fiche|
      get candidature_document_path(fiche, piece)
      expect(response).to have_http_status(:not_found)
    end
  end
end
