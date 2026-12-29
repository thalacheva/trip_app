# Trip App

A Rails **API-only** service that exposes **REST JSON** endpoints for managing **trips** (destinations with descriptions, images, and ratings) and finding the nearest **campsites** to a point. It uses **PostgreSQL** with **PostGIS**, **Kaminari** for pagination, and **Active Model Serializers** for response shaping on single-trip actions.

## Requirements

- **Ruby** 3.2.7 (see `.ruby-version`)
- **PostgreSQL** with the **PostGIS** extension available (`brew install postgis` on macOS). The migrations enable it, so the database role must be allowed to create extensions.
- `pg_dump` on the `PATH`, because the schema is kept in `db/structure.sql`
- **Bundler**

## Setup

```bash
bundle install
```

Configure the database in `config/database.yml` (defaults use local PostgreSQL databases `trip_app_development` and `trip_app_test`).

Create and migrate the database:

```bash
bin/rails db:create
bin/rails db:migrate
```

Optional sample data from `db/seeds/trips.json` and `db/seeds/campsites.json`:

```bash
bin/rails db:seed
```

## Run the application

```bash
bin/rails server
```

The API is served at `http://localhost:3000` by default.

## Health check

| Method | Path  | Description        |
| ------ | ----- | ------------------ |
| GET    | `/up` | Rails health check |

## API (`/api/v1`)

All JSON endpoints expect `Content-Type: application/json` where a body is sent.

### List trips

`GET /api/v1/trips`

Returns a paginated list. Each item includes `id`, `name`, `image_url`, `short_description`, `rating` and the route points `start_latitude`, `start_longitude`, `end_latitude`, `end_longitude` (not `long_description`). The route points are `null` for trips without a route.

**Query parameters**

| Parameter    | Description                                                                 |
| ------------ | --------------------------------------------------------------------------- |
| `page`       | Page number (Kaminari).                                                     |
| `per_page`   | Items per page (default **10**).                                            |
| `search`     | Case-insensitive substring match on `name` (PostgreSQL `ILIKE`).            |
| `min_rating` | Only trips with `rating` greater than or equal to this value.               |
| `sort`       | `rating_asc`, `rating_desc`, or omit / other values for **name ascending**. |

**Response shape**

```json
{
  "data": [
    {
      "id": 1,
      "name": "Example",
      "image_url": "https://example.com/photo.jpg",
      "short_description": "…",
      "rating": 5
    }
  ],
  "meta": {
    "current_page": 1,
    "total_pages": 1,
    "total_count": 10,
    "per_page": 10
  }
}
```

### Show trip

`GET /api/v1/trips/:id`

Returns one trip with all attributes serialized (including `long_description`).

### Create trip

`POST /api/v1/trips`

**Request body** (nested `trip` object):

```json
{
  "trip": {
    "name": "Example Park",
    "image_url": "https://example.com/image.jpg",
    "short_description": "Short text",
    "long_description": "Longer text",
    "rating": 4,
    "start_latitude": 35.1983,
    "start_longitude": -111.6513,
    "end_latitude": 36.0544,
    "end_longitude": -112.1401
  }
}
```

- **Success:** `201 Created` with the created trip JSON.
- **Validation errors:** `422 Unprocessable Content` with `{ "errors": { "field": ["message"] } }`.

**Constraints (application / DB):** `name` is unique; `rating` must be **1–5**; `image_url` must look like a valid URI. The route is optional: send both the start and the end point, or neither. Latitudes are from -90 to 90 and longitudes from -180 to 180.

### Nearest campsites

`GET /api/v1/campsites/nearest`

Returns the campsites closest to a point, nearest first. Use it while planning a trip to find places to stay around a destination.

**Query parameters**

| Parameter   | Description                                                            |
| ----------- | ---------------------------------------------------------------------- |
| `lat`       | **Required.** Latitude of the point, from -90 to 90.                   |
| `lng`       | **Required.** Longitude of the point, from -180 to 180.                |
| `limit`     | Number of campsites to return (default **10**, maximum **50**).        |
| `radius_km` | Only campsites within this many kilometres of the point.               |

**Response shape**

```json
{
  "data": [
    {
      "id": 1,
      "name": "Mather Campground",
      "image_url": "https://example.com/photo.jpg",
      "latitude": 36.0497,
      "longitude": -112.1213,
      "distance_meters": 1240
    }
  ]
}
```

- **Invalid or missing parameters:** `400 Bad Request` with `{ "errors": { "param": ["message"] } }`.

`image_url` is `null` for campsites without a photo.

Distances are calculated on the sphere in metres. Campsites store `latitude` and `longitude`; PostgreSQL generates a `geography(Point, 4326)` column `location` from them, indexed with GiST. The search orders by the `<->` operator and filters the radius with `ST_DWithin`, so both use the index.

## Frontend

A small **React** app (Vite) in `frontend/` that uses the API: it lists, filters and opens trips, adds a trip, and shows trip routes and the nearest campsites on a map.

Requires **Node.js** 20.19+.

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` with the Rails server running. The dev server forwards `/api` requests to `http://localhost:3000`; set `API_URL` to point it at a different address.

The map uses OpenStreetMap tiles, and the road route of the selected trip comes from the public OSRM demo server (`router.project-osrm.org`). Both are fine for development but are not meant for production traffic. If the route cannot be loaded, the map shows a straight line between the start and the end point.

## Tests

```bash
bin/rails db:test:prepare
bundle exec rspec
```

Request specs live under `spec/requests/api/v1/`.
