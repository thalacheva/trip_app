class CreateCampsites < ActiveRecord::Migration[7.1]
  def up
    enable_extension "postgis"

    create_table :campsites do |t|
      t.string :name, limit: 100, null: false
      t.float :latitude, null: false
      t.float :longitude, null: false
      t.timestamps

      t.check_constraint "latitude >= -90 AND latitude <= 90", name: "latitude_range"
      t.check_constraint "longitude >= -180 AND longitude <= 180", name: "longitude_range"
    end

    # ST_MakePoint takes longitude first, then latitude.
    execute <<~SQL
      ALTER TABLE campsites ADD COLUMN location geography(Point, 4326) NOT NULL
        GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography) STORED;
    SQL

    add_index :campsites, :location, using: :gist
  end

  def down
    drop_table :campsites
    disable_extension "postgis"
  end
end
