class ConnexionsIaController < ApplicationController
  def update
    user = current_user
    provider = params[:provider].to_s
    model = params[:model].to_s.strip
    key = params[:api_key].to_s.strip
    user.with_lock do
      if provider == "local"
        user.update!(ai_provider: provider, ai_model: nil, ai_key_ciphertext: nil)
      else
        reuse_key = provider == user.ai_provider && user.ai_key_ciphertext.present?
        valid = User::AI_ENDPOINTS.key?(provider) && model.size.between?(1, 200) &&
          (key.match?(/\A[!-~]{1,2048}\z/) || (key.empty? && reuse_key))
        return head :unprocessable_entity unless valid

        user.ai_key = key if key.present?
        user.update!(ai_provider: provider, ai_model: model)
      end
    end
    render json: user.ai_preferences
  end
end
