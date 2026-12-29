module Api::V1
  class CampsitesController < ApplicationController
    DEFAULT_LIMIT = 10
    MAX_LIMIT = 50

    def nearest
      errors = search_errors
      return render json: { errors: errors }, status: :bad_request if errors.any?

      campsites = Campsite.nearest_to(lat, lng).limit(limit)
      campsites = campsites.within_radius(lat, lng, radius_km * 1000) if radius_km

      render json: {
        data: ActiveModelSerializers::SerializableResource.new(
          campsites, each_serializer: CampsiteSerializer
        ).as_json
      }, status: :ok
    end

    private

    def lat = number_param(:lat)
    def lng = number_param(:lng)
    def radius_km = number_param(:radius_km)

    def limit
      value = Integer(params[:limit].presence || DEFAULT_LIMIT, exception: false)
      value&.clamp(1, MAX_LIMIT)
    end

    def number_param(key)
      value = Float(params[key].presence, exception: false)
      value if value&.finite?
    end

    def search_errors
      errors = {}
      errors[:lat] = ["must be a number between -90 and 90"] unless lat&.between?(-90, 90)
      errors[:lng] = ["must be a number between -180 and 180"] unless lng&.between?(-180, 180)
      errors[:limit] = ["must be an integer"] unless limit
      if params[:radius_km].present? && !radius_km&.positive?
        errors[:radius_km] = ["must be a number greater than 0"]
      end
      errors
    end
  end
end
