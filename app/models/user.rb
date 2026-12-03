class User < ApplicationRecord
  has_secure_password
  has_many :login_sessions, dependent: :destroy
  has_many :candidatures, dependent: :destroy
  has_many :entretiens, through: :candidatures

  normalizes :email, with: ->(value) { value.strip.downcase }
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP, message: "invalide" },
                    uniqueness: { case_sensitive: false, message: "déjà utilisée" }
  validates :password, length: { minimum: 12, message: "doit contenir au moins 12 caractères" }, allow_nil: true

  AI_ENDPOINTS = {
    "OpenRouter" => "https://openrouter.ai/api/v1/chat/completions",
    "Google Gemini" => "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    "Groq" => "https://api.groq.com/openai/v1/chat/completions",
    "OpenAI" => "https://api.openai.com/v1/chat/completions",
    "Mistral" => "https://api.mistral.ai/v1/chat/completions"
  }.freeze

  def ai_preferences
    { provider: ai_provider, model: ai_model }
  end

  def ai_key=(key)
    self.ai_key_ciphertext = ai_encryptor.encrypt_and_sign(key, purpose: "user-#{id}")
  end

  def ai_key
    ai_encryptor.decrypt_and_verify(ai_key_ciphertext, purpose: "user-#{id}")
  end

  private

  def ai_encryptor
    secret = Rails.application.key_generator.generate_key("cap-ai-api-key-v1", 32)
    ActiveSupport::MessageEncryptor.new(secret, cipher: "aes-256-gcm", serializer: JSON)
  end
end
