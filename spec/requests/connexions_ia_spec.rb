require "rails_helper"
require "net/http"

RSpec.describe "Connexion IA du profil", type: :request do
  let(:password) { "Une longue phrase de test" }
  let(:user) { User.create!(email: "profil-ia@example.test", password: password) }
  let(:params_ia) { { provider: "OpenRouter", model: "example/model", api_key: "test-key-123" } }

  it "exige une session" do
    patch parametres_ia_path, params: params_ia, as: :json
    expect(response).to redirect_to(connexion_path)
  end

  context "avec une session" do
    before { post connexion_path, params: { email: user.email, password: password } }

    it "protège la clé et conserve la connexion pour ce profil seulement" do
      autre = User.create!(email: "autre-api@example.test", password: password)
      patch parametres_ia_path, params: params_ia.merge(user_id: autre.id), as: :json
      expect(response.parsed_body).to eq("provider" => "OpenRouter", "model" => "example/model")
      expect(user.reload.ai_key_ciphertext).not_to include(params_ia[:api_key])
      expect(user.ai_key).to eq(params_ia[:api_key])
      expect(autre.reload.ai_provider).to eq("local")
      get root_path
      expect(response.body).not_to include(params_ia[:api_key], user.ai_key_ciphertext)

      patch parametres_ia_path, params: params_ia.merge(model: "another/model", api_key: ""), as: :json
      expect(user.reload.ai_model).to eq("another/model")
      expect(user.ai_key).to eq(params_ia[:api_key])
      patch parametres_ia_path, params: params_ia.merge(provider: "Groq", api_key: ""), as: :json
      expect(response.status).to eq(422)
      expect(user.reload.ai_provider).to eq("OpenRouter")

      patch parametres_ia_path, params: { provider: "local" }, as: :json
      expect(user.reload.ai_key_ciphertext).to be_nil
      expect(user.ai_provider).to eq("local")
    end

    it "signale une indisponibilité du fournisseur et conserve le résumé enregistré" do
      patch parametres_ia_path, params: params_ia, as: :json
      candidature = user.candidatures.create!(entreprise: "Iris", poste: "Dev", resume_poste: "Résumé précédent")
      client = instance_double(Net::HTTP).as_null_object
      allow(Net::HTTP).to receive(:new).and_return(client)
      allow(client).to receive(:post).and_return(Net::HTTPServiceUnavailable.new("1.1", "503", "Unavailable"))
      patch candidature_fiche_poste_path(candidature), params: {
        texte: "Maintenir une application Ruby et ses tests.", revision: 0,
        provider: params_ia[:provider], model: params_ia[:model]
      }, as: :json
      expect(response.parsed_body).to eq("erreur" => "service_api")
      expect(candidature.reload.resume_poste).to eq("Résumé précédent")
      expect(candidature.revision_poste).to eq(0)
    end

    it "termine et sauvegarde l’analyse locale après une panne Gemini" do
      patch parametres_ia_path, params: params_ia.merge(provider: "Google Gemini"), as: :json
      candidature = user.candidatures.create!(entreprise: "Iris", poste: "Dev")
      texte = "Maintenir une application Ruby et ses tests."
      expect(AnalysePoste).to receive(:call).with(texte, nil, user).ordered.and_raise(AnalysePoste::ErreurApi.new("service_api"))
      expect(AnalysePoste).to receive(:call).with(texte, nil).ordered.and_return(resume_poste: "Maintenance.", competences_poste: ["Ruby"])
      patch candidature_fiche_poste_path(candidature), params: {
        texte: texte, revision: 0, provider: "Google Gemini", model: params_ia[:model]
      }, as: :json
      expect(response).to have_http_status(:ok)
      expect(candidature.reload.competences_poste).to eq(["Ruby"])
      expect(user.reload.ai_provider).to eq("Google Gemini")
      expect(flash[:notice]).to include("moteur local")
    end

    [
      ["OpenRouter", "example/model", "openrouter.ai", "/api/v1/chat/completions"],
      ["Google Gemini", "gemini-test", "generativelanguage.googleapis.com", "/v1beta/openai/chat/completions"]
    ].each do |provider, model, host, endpoint|
      it "analyse avec #{provider} et enregistre le résultat sur la fiche" do
        patch parametres_ia_path, params: params_ia.merge(provider: provider, model: model), as: :json
        candidature = user.candidatures.create!(entreprise: "Iris", poste: "Dev")
        texte = "Développer une application en Ruby et maintenir ses tests."
        client = instance_double(Net::HTTP).as_null_object
        expect(Net::HTTP).to receive(:new).with(host, 443, nil).and_return(client)
        expect(client).to receive(:use_ssl=).with(true)
        reply = Net::HTTPOK.new("1.1", "200", "OK")
        allow(reply).to receive(:body).and_return({choices: [{message: {content: {summary: "Développement.", skills: ["Ruby"]}.to_json}}]}.to_json)
        expect(client).to receive(:post) do |path, body, headers|
          expect(path).to eq(endpoint)
          expect(headers["Authorization"]).to eq("Bearer test-key-123")
          expect(JSON.parse(body)).to include("model" => model)
          expect(JSON.parse(body)["messages"].last["content"]).to eq(texte)
          reply
        end
        patch candidature_fiche_poste_path(candidature), params: { texte: texte, revision: 0, provider: provider, model: model }, as: :json
        expect(response).to have_http_status(:ok)
        expect(candidature.reload.competences_poste).to eq(["Ruby"])
      end
    end
  end
end
