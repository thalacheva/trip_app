require 'json'

# Seeds can be run more than once: existing trips are left as they are,
# existing campsites are updated from the seed file.

trips = JSON.parse(File.read('db/seeds/trips.json'))

trips['trips'].each do |trip|
  Trip.create_with(
    image_url: trip['image'],
    short_description: trip['description'],
    long_description: trip['long_description'],
    rating: trip['rating']
  ).find_or_create_by!(name: trip['name'])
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
