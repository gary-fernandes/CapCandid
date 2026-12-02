class DashboardController < ApplicationController
  def index
    @actions = current_user.candidatures.where(etape: ["Envoyée", "En entretien"]).where.not(action_a_faire: [nil, ""]).where(action_prevue: ..Date.current).order(:action_prevue)
    @total = current_user.candidatures.count
    @entretiens = current_user.entretiens.a_venir.includes(:candidature)
    @relances = current_user.entretiens.a_relancer.includes(:candidature)
    @calendrier = current_user.entretiens.actifs.order(:debut, :id)
      .pluck(:id, :candidature_id, :debut, :format_entretien, "candidatures.entreprise")
      .map do |id, candidature_id, debut, format, entreprise|
        { id: id, candidature_id: candidature_id, jour: debut.in_time_zone.to_date,
          heure: debut.in_time_zone.strftime("%H:%M"), format_entretien: format, entreprise: entreprise }
      end
    @recentes = current_user.candidatures.order(updated_at: :desc).limit(4)
  end
end
