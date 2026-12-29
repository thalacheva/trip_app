RSpec.describe "Api::V1::Campsites", type: :request do
  describe "GET /api/v1/campsites/nearest" do
    # Sofia city centre
    let(:point) { { lat: 42.6977, lng: 23.3219 } }

    before do
      Campsite.create!(name: "Plovdiv", latitude: 42.1354, longitude: 24.7453)
      Campsite.create!(name: "Vitosha", latitude: 42.5833, longitude: 23.2667,
                       image_url: "https://example.com/vitosha.jpg")
      Campsite.create!(name: "Varna", latitude: 43.2141, longitude: 27.9147)
    end

    it "returns campsites ordered by distance" do
      get "/api/v1/campsites/nearest", params: point

      expect(response).to have_http_status(:ok)
      data = response.parsed_body["data"]
      expect(data.map { |row| row["name"] }).to eq(%w[Vitosha Plovdiv Varna])
      expect(data.first).to include("id", "name", "latitude" => 42.5833, "longitude" => 23.2667,
                                    "image_url" => "https://example.com/vitosha.jpg")
      expect(data.second).to include("image_url" => nil)
      expect(data.first["distance_meters"]).to be_within(500).of(13_500)
      expect(data.first).not_to have_key("location")
    end

    it "respects the limit param" do
      get "/api/v1/campsites/nearest", params: point.merge(limit: 1)

      expect(response.parsed_body["data"].map { |row| row["name"] }).to eq(%w[Vitosha])
    end

    it "filters by radius_km" do
      get "/api/v1/campsites/nearest", params: point.merge(radius_km: 150)

      expect(response.parsed_body["data"].map { |row| row["name"] }).to eq(%w[Vitosha Plovdiv])
    end

    it "returns 400 when coordinates are missing" do
      get "/api/v1/campsites/nearest"

      expect(response).to have_http_status(:bad_request)
      expect(response.parsed_body["errors"]).to include("lat", "lng")
    end

    it "returns 400 when params are invalid" do
      get "/api/v1/campsites/nearest", params: { lat: 95, lng: "abc", limit: "x", radius_km: -1 }

      expect(response).to have_http_status(:bad_request)
      expect(response.parsed_body["errors"]).to include("lat", "lng", "limit", "radius_km")
    end
  end
end
