class User < ApplicationRecord
  has_secure_password
  has_many :login_sessions, dependent: :destroy
  has_many :candidatures, dependent: :destroy
  has_many :entretiens, through: :candidatures

  normalizes :email, with: ->(value) { value.strip.downcase }
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP, message: "invalide" },
                    uniqueness: { case_sensitive: false, message: "déjà utilisée" }
  validates :password, length: { minimum: 12, message: "doit contenir au moins 12 caractères" }, allow_nil: true
end
