class Entretien < ApplicationRecord
  belongs_to :candidature
  validates :format_entretien, :debut, presence: { message: "à renseigner" }
  scope :actifs, -> { joins(:candidature).where(candidatures: { etape: ["Envoyée", "En entretien"] }) }
  scope :a_venir, -> { actifs.where(debut: Time.current..).order(:debut) }
  scope :a_relancer, -> { actifs.where(suivi_termine: nil, reponse_prevue: ...Date.current).order(:reponse_prevue) }
end
