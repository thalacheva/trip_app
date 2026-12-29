require 'json'

# Seeds can be run more than once: existing trips and campsites are updated from the seed files.

trips = JSON.parse(File.read('db/seeds/trips.json'))

trips['trips'].each do |trip|
  Trip.find_or_initialize_by(name: trip['name']).update!(
    image_url: trip['image'],
    short_description: trip['description'],
    long_description: trip['long_description'],
    rating: trip['rating'],
    start_latitude: trip.dig('start', 'latitude'),
    start_longitude: trip.dig('start', 'longitude'),
    end_latitude: trip.dig('end', 'latitude'),
    end_longitude: trip.dig('end', 'longitude')
  )
end

puts "Seeded #{Trip.count} trips successfully"

campsites = JSON.parse(File.read('db/seeds/campsites.json'))

campsites['campsites'].each do |campsite|
  Campsite.find_or_initialize_by(name: campsite['name']).update!(
    latitude: campsite['latitude'],
    longitude: campsite['longitude'],
    image_url: campsite['image']
  )
end

puts "Seeded #{Campsite.count} campsites successfully"
