class FichesPosteController < ApplicationController
  before_action :charger

  def show
  end

  def update
    texte = params[:texte].to_s.strip
    return render json: { erreur: "longueur" }, status: 422 unless texte.size.between?(30, 12_000)
    revision = params[:revision]
    return render json: { erreur: "conflit" }, status: 409 unless revision.to_s == @candidature.revision_poste.to_s

    if current_user.ai_provider != "local" && [params[:provider], params[:model]] != [current_user.ai_provider, current_user.ai_model]
      return render json: { erreur: "connexion_modifiee" }, status: 409
    end

    resultat = analyser(texte)
    @candidature.with_lock do
      if @candidature.revision_poste.to_s != revision.to_s
        return render json: { erreur: "conflit" }, status: 409
      end
      @candidature.update!(resultat.merge(texte_poste: texte, revision_poste: @candidature.revision_poste + 1))
    end
    flash[:notice] = "Analyse enregistrée avec le moteur local après l’échec de Gemini." if @secours_local
    render json: @candidature.slice(:texte_poste, :resume_poste, :competences_poste, :revision_poste)
  rescue AnalysePoste::ErreurApi => error
    render json: { erreur: error.code }, status: 502
  rescue AnalysePoste::Indisponible
    code = current_user.ai_provider == "local" ? "indisponible" : "api"
    render json: { erreur: @secours_local ? "secours_indisponible" : code }, status: 503
  end

  private

  def analyser(texte)
    AnalysePoste.call(texte, cookies[:cap_lang], current_user)
  rescue AnalysePoste::ErreurApi => error
    raise unless current_user.ai_provider == "Google Gemini" && %w[service_api reseau_api quota_api format_api].include?(error.code)

    @secours_local = true
    AnalysePoste.call(texte, cookies[:cap_lang])
  end

  def charger
    @candidature = current_user.candidatures.find(params[:candidature_id])
  end
end
