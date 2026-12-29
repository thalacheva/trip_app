RSpec.describe Campsite, type: :model do
  # Sofia city centre
  let(:lat) { 42.6977 }
  let(:lng) { 23.3219 }

  describe "validations" do
    it "is valid with valid attributes" do
      expect(Campsite.new(name: "Camp", latitude: lat, longitude: lng)).to be_valid
    end

    it "is invalid without a name" do
      expect(Campsite.new(name: nil, latitude: lat, longitude: lng)).to be_invalid
    end

    it "is invalid with a latitude out of range" do
      expect(Campsite.new(name: "Camp", latitude: 91, longitude: lng)).to be_invalid
    end

    it "is invalid with a longitude out of range" do
      expect(Campsite.new(name: "Camp", latitude: lat, longitude: 181)).to be_invalid
    end

    it "is valid with an image URL" do
      campsite = Campsite.new(name: "Camp", latitude: lat, longitude: lng,
                              image_url: "https://example.com/photo.jpg")

      expect(campsite).to be_valid
    end

    it "is invalid with an image URL that is not a URL" do
      campsite = Campsite.new(name: "Camp", latitude: lat, longitude: lng, image_url: "not a url")

      expect(campsite).to be_invalid
      expect(campsite.errors[:image_url]).to eq(["is not a valid URL"])
    end
  end

  describe "scopes" do
    let!(:plovdiv) { Campsite.create!(name: "Plovdiv", latitude: 42.1354, longitude: 24.7453) }
    let!(:vitosha) { Campsite.create!(name: "Vitosha", latitude: 42.5833, longitude: 23.2667) }
    let!(:varna) { Campsite.create!(name: "Varna", latitude: 43.2141, longitude: 27.9147) }

    describe ".nearest_to" do
      it "orders campsites by distance from the point" do
        expect(Campsite.nearest_to(lat, lng).map(&:name)).to eq(%w[Vitosha Plovdiv Varna])
      end

      it "exposes the distance in meters" do
        nearest = Campsite.nearest_to(lat, lng).first

        expect(nearest.distance_meters).to be_within(500).of(13_500)
      end
    end

    describe ".within_radius" do
      it "returns only campsites inside the radius" do
        expect(Campsite.within_radius(lat, lng, 150_000)).to contain_exactly(vitosha, plovdiv)
      end
    end
  end
end
