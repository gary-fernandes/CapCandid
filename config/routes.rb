Rails.application.routes.draw do
  get "connexion", to: "sessions#new"
  post "connexion", to: "sessions#create"
  delete "deconnexion", to: "sessions#destroy"
  get "inscription", to: "registrations#new"
  post "inscription", to: "registrations#create"
  get "up", to: "rails/health#show"
  patch "parametres/ia", to: "connexions_ia#update"
  root "dashboard#index"
  resources :candidatures, except: :destroy do
    resource :fiche_poste, only: %i[show update], controller: "fiches_poste"
    resources :documents, only: %i[index create show destroy]
    resources :entretiens, only: %i[new create edit update]
  end
end
