# Démonstration facultative. db:prepare laisse le tableau personnel vide.
if ENV["DEMO"] == "1"
  user = User.find_by!(email: ENV.fetch("DEMO_EMAIL"))
  Candidature.transaction do
    [
      ["Atelier Sillage", "Développeur Ruby on Rails", "En entretien", "Technique", 1],
      ["Studio Mistral", "Développeur backend", "En entretien", "Échange RH", -5],
      ["Maison Pixel", "Développeur full stack", "En entretien", "Rencontre équipe", 4],
      ["Épure", "Développeur web", "Envoyée", nil, nil]
    ].each do |entreprise, poste, etape, format, decalage|
      c = user.candidatures.find_or_initialize_by(entreprise: entreprise, poste: poste)
      next unless c.new_record?
      c.update!(etape: etape)
      next unless format
      c.entretiens.create!(format_entretien: format, debut: decalage.days.from_now.change(hour: 14),
        reponse_prevue: decalage.negative? ? Date.yesterday : nil,
        questions: decalage.negative? ? "Comment testes-tu une fonctionnalité Rails ?" : nil)
    end
  end
end
