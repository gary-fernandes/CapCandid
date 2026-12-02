class DashboardController < ApplicationController
  def index
    @actions = current_user.candidatures.where(etape: ["Envoyée", "En entretien"]).where.not(action_a_faire: [nil, ""]).where(action_prevue: ..Date.current).order(:action_prevue)
    @total = current_user.candidatures.count
    @entretiens = current_user.entretiens.a_venir.includes(:candidature)
    @relances = current_user.entretiens.a_relancer.includes(:candidature)
    @recentes = current_user.candidatures.order(updated_at: :desc).limit(4)
  end
end
