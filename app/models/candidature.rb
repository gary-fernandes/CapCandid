class Candidature < ApplicationRecord
  ETAPES = ["Envoyée", "En entretien", "Offre", "Refus"].freeze
  belongs_to :user
  has_many :pieces_jointes, class_name: "PieceJointe", dependent: :delete_all
  has_many :entretiens, dependent: :destroy
  validates :entreprise, :poste, presence: { message: "à renseigner" }
  validates :etape, inclusion: { in: ETAPES, message: "inconnue" }
  validate :annonce_http

  private

  def annonce_http
    return if annonce.blank?
    url = URI.parse(annonce)
    errors.add(:annonce, "doit être un lien HTTP ou HTTPS") unless url.is_a?(URI::HTTP) && url.host.present?
  rescue URI::InvalidURIError
    errors.add(:annonce, "invalide")
  end
end
