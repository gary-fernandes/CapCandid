class DocumentsController < ApplicationController
  before_action :charger_candidature

  def index
  end

  def create
    @candidature.with_lock { PieceJointe.enregistrer!(@candidature, params.fetch(:documents, {})) }
    redirect_to candidature_documents_path(@candidature), notice: "Documents enregistrés."
  rescue ActiveRecord::RecordInvalid
    render :index, status: :unprocessable_entity
  end

  def show
    piece = @candidature.pieces_jointes.find(params[:id])
    response.headers["Cache-Control"] = "private, no-store"
    send_data piece.contenu, type: "application/pdf", disposition: "attachment", filename: piece.nom
  end

  def destroy
    @candidature.pieces_jointes.find(params[:id]).destroy!
    redirect_to candidature_documents_path(@candidature), status: :see_other, notice: "Document retiré."
  end

  private

  def charger_candidature
    @candidature = current_user.candidatures.find(params[:candidature_id])
  end
end
