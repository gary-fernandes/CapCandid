class CandidaturesController < ApplicationController
  before_action :charger, only: %i[show edit update]

  def index
    @candidatures = current_user.candidatures.order(updated_at: :desc)
    if params[:q].present?
      terme = ActiveRecord::Base.sanitize_sql_like(params[:q].strip)
      @candidatures = @candidatures.where("entreprise ILIKE ? ESCAPE '\\' OR poste ILIKE ? ESCAPE '\\'", "%#{terme}%", "%#{terme}%")
    end
    @candidatures = @candidatures.where(etape: params[:etape]) if params[:etape].present?
  end

  def show
    @entretiens = @candidature.entretiens.order(debut: :desc)
  end

  def new
    @candidature = current_user.candidatures.new
  end

  def create
    @candidature = current_user.candidatures.new(champs)
    enregistrer(:new)
  end

  def edit
  end

  def update
    @candidature.assign_attributes(champs)
    enregistrer(:edit)
  end

  private

  def charger
    @candidature = current_user.candidatures.find(params[:id])
  end

  def champs
    params.require(:candidature).permit(:entreprise, :poste, :etape, :contact, :annonce, :action_a_faire, :action_prevue,
      :contrat, :organisation, :lieu, :source, :remuneration, :date_envoi, :notes)
  end

  def enregistrer(vue)
    Candidature.transaction do
      @candidature.save!
      if params[:documents].present?
        @candidature.with_lock { PieceJointe.enregistrer!(@candidature, params[:documents]) }
      end
    end
    redirect_to @candidature, notice: "Candidature enregistrée."
  rescue ActiveRecord::RecordInvalid
    render vue, status: :unprocessable_entity
  end
end
