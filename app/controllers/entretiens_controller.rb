class EntretiensController < ApplicationController
  before_action :charger_candidature
  before_action :charger_entretien, only: %i[edit update]

  def new
    @entretien = @candidature.entretiens.build
  end

  def create
    @entretien = @candidature.entretiens.build(champs)
    Entretien.transaction do
      @entretien.save!
      @candidature.update!(etape: "En entretien") if @candidature.etape == "Envoyée"
    end
    redirect_to @candidature, notice: "Entretien ajouté."
  rescue ActiveRecord::RecordInvalid
    render :new, status: :unprocessable_entity
  end

  def edit
  end

  def update
    if @entretien.update(champs)
      redirect_to @candidature, notice: "Suivi enregistré."
    else
      render :edit, status: :unprocessable_entity
    end
  end

  private

  def charger_candidature
    @candidature = current_user.candidatures.find(params[:candidature_id])
  end

  def charger_entretien
    @entretien = @candidature.entretiens.find(params[:id])
  end

  def champs
    params.require(:entretien).permit(:format_entretien, :debut, :questions, :a_revoir, :reponse_prevue, :suivi_termine)
  end
end
