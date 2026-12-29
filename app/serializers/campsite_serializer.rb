class CampsiteSerializer < ActiveModel::Serializer
  attributes :id, :name, :latitude, :longitude, :distance_meters

  def distance_meters
    object.distance_meters.round
  end
end
