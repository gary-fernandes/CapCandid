class DashboardController < ApplicationController
  def index
    @actions = Candidature.where(etape: ["Envoyée", "En entretien"]).where.not(action_a_faire: [nil, ""]).where(action_prevue: ..Date.current).order(:action_prevue)
    @total = Candidature.count
    @entretiens = Entretien.a_venir.includes(:candidature)
    @relances = Entretien.a_relancer.includes(:candidature)
    @recentes = Candidature.order(updated_at: :desc).limit(4)
  end
end
