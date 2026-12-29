Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :trips, only: [:index, :show, :create]
      resources :campsites, only: [] do
        get :nearest, on: :collection
      end
    end
  end

  get "up" => "rails/health#show", as: :rails_health_check
end
