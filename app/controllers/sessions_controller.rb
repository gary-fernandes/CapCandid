class SessionsController < ApplicationController
  skip_before_action :exiger_connexion, only: %i[new create]
  rate_limit to: 15, within: 3.minutes, only: :create,
             with: -> { render plain: (cookies[:cap_lang] == "en" ? "Try again in a few minutes." : "Réessaie dans quelques minutes."), status: :too_many_requests }

  def new
    redirect_to root_path if current_user
  end

  def create
    user = User.authenticate_by(email: params[:email], password: params[:password])
    return connecter(user) if user

    flash.now[:alert] = "Adresse e-mail ou mot de passe incorrect."
    render :new, status: :unprocessable_entity
  end

  def destroy
    current_login.destroy!
    reset_session
    redirect_to connexion_path, status: :see_other
  end
end
