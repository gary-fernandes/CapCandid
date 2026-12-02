module ApplicationHelper
  MOIS = %w[janvier février mars avril mai juin juillet août septembre octobre novembre décembre].freeze
  JOURS = %w[dimanche lundi mardi mercredi jeudi vendredi samedi].freeze

  def date_fr(date, jour: false)
    [jour && JOURS[date.wday], date.day, MOIS[date.month - 1], date.year].select(&:itself).join(" ")
  end

  def initiales(texte)
    mots = texte.split
    (mots.size > 1 ? mots.first(2).map(&:first).join : texte.first(2)).upcase
  end
end
