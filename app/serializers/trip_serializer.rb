class TripSerializer < ActiveModel::Serializer
  attributes :id, :name, :image_url, :short_description, :long_description, :rating,
             :start_latitude, :start_longitude, :end_latitude, :end_longitude
end
