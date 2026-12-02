Rails.application.routes.draw do
  root "dashboard#index"
  resources :candidatures, except: :destroy do
    resources :entretiens, only: %i[new create edit update]
  end
end
