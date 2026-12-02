class FichesPosteController < ApplicationController
  before_action :charger

  def show
  end

  def update
    texte = params[:texte].to_s.strip
    return render json: { erreur: "longueur" }, status: 422 unless texte.size.between?(30, 12_000)
    revision = params[:revision]
    return render json: { erreur: "conflit" }, status: 409 unless revision.to_s == @candidature.revision_poste.to_s

    resultat = AnalysePoste.call(texte, cookies[:cap_lang])
    @candidature.with_lock do
      if @candidature.revision_poste.to_s != revision.to_s
        return render json: { erreur: "conflit" }, status: 409
      end
      @candidature.update!(resultat.merge(texte_poste: texte, revision_poste: @candidature.revision_poste + 1))
    end
    render json: @candidature.slice(:texte_poste, :resume_poste, :competences_poste, :revision_poste)
  rescue AnalysePoste::Indisponible
    render json: { erreur: "indisponible" }, status: 503
  end

  private

  def charger
    @candidature = current_user.candidatures.find(params[:candidature_id])
  end
end
