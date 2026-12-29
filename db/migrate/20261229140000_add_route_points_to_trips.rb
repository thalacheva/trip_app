class AddRoutePointsToTrips < ActiveRecord::Migration[7.1]
  def change
    add_column :trips, :start_latitude, :float
    add_column :trips, :start_longitude, :float
    add_column :trips, :end_latitude, :float
    add_column :trips, :end_longitude, :float

    add_check_constraint :trips,
      "start_latitude BETWEEN -90 AND 90 AND end_latitude BETWEEN -90 AND 90",
      name: "trips_latitude_range"
    add_check_constraint :trips,
      "start_longitude BETWEEN -180 AND 180 AND end_longitude BETWEEN -180 AND 180",
      name: "trips_longitude_range"
    # A route has both points or none.
    add_check_constraint :trips,
      "num_nulls(start_latitude, start_longitude, end_latitude, end_longitude) IN (0, 4)",
      name: "trips_route_complete"
  end
end
