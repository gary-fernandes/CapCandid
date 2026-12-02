class RegistrationsController < ApplicationController
  skip_before_action :exiger_connexion
  before_action -> { redirect_to root_path if current_user }

  def new
    @user = User.new
  end

  def create
    @user = User.new(params.require(:user).permit(:email, :password, :password_confirmation))
    return connecter(@user) if @user.save

    render :new, status: :unprocessable_entity
  rescue ActiveRecord::RecordNotUnique
    @user.errors.add(:email, "déjà utilisée")
    render :new, status: :unprocessable_entity
  end
end
