class ApplicationController < ActionController::Base
  before_action :exiger_connexion
  helper_method :current_user

  private

  def current_login
    @current_login ||= LoginSession.includes(:user).find_by(id: session[:login_id]) if session[:login_id]
  end

  def current_user
    current_login&.user
  end

  def exiger_connexion
    redirect_to connexion_path unless current_user
  end

  def connecter(user)
    current_login&.destroy!
    reset_session
    session[:login_id] = user.login_sessions.create!.id
    redirect_to root_path
  end
end
