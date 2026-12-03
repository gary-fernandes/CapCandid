module ApplicationHelper
  def react_page(screen, title, **props)
    content_for :title, title
    data = { screen: screen, title: title, email: current_user&.email,
             ai: current_user&.ai_preferences, providers: User::AI_ENDPOINTS.keys,
             alert: flash[:alert], notice: flash[:notice], props: props }
    tag.script(raw(json_escape(data.to_json)), id: "cap-page", type: "application/json")
  end

  def fiche(c)
    c.slice(:id, :entreprise, :poste, :etape, :contact, :annonce, :action_a_faire, :action_prevue,
      :contrat, :organisation, :lieu, :source, :remuneration, :date_envoi, :notes)
  end

  def rendez_vous(e)
    e.slice(:id, :candidature_id, :format_entretien, :questions, :a_revoir, :reponse_prevue, :suivi_termine)
      .merge(debut: e.debut&.iso8601, heure_locale: e.debut&.strftime("%Y-%m-%dT%H:%M"))
  end

  def agenda(relation)
    relation.map { |e| rendez_vous(e).merge(entreprise: e.candidature.entreprise, poste: e.candidature.poste) }
  end
end
