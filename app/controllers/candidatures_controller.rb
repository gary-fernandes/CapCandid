class CandidaturesController < ApplicationController
  before_action :charger, only: %i[show edit update]

  def index
    @candidatures = Candidature.order(updated_at: :desc)
    if params[:q].present?
      terme = ActiveRecord::Base.sanitize_sql_like(params[:q].strip)
      @candidatures = @candidatures.where("entreprise LIKE ? ESCAPE '\\' OR poste LIKE ? ESCAPE '\\'", "%#{terme}%", "%#{terme}%")
    end
    @candidatures = @candidatures.where(etape: params[:etape]) if params[:etape].present?
  end

  def show
    @entretiens = @candidature.entretiens.order(debut: :desc)
  end

  def new
    @candidature = Candidature.new
  end

  def create
    @candidature = Candidature.new(champs)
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
    @candidature = Candidature.find(params[:id])
  end

  def champs
    params.require(:candidature).permit(:entreprise, :poste, :etape, :contact, :annonce, :action_a_faire, :action_prevue)
  end

  def enregistrer(vue)
    if @candidature.save
      redirect_to @candidature, notice: "Candidature enregistrée."
    else
      render vue, status: :unprocessable_entity
    end
  end
end
