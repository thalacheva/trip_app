import { useEffect, useState } from "react";
import { listTrips, nearestCampsites, roadRoute } from "./api.js";
import CampsiteMap from "./CampsiteMap.jsx";
import { formatDistance, formatDuration } from "./format.js";
import FieldErrors from "./FieldErrors.jsx";

// Grand Canyon Village, so the seeded campsites give results straight away.
const INITIAL = { lat: "36.0544", lng: "-112.1401", radius_km: "", limit: "10" };

export default function Campsites() {
  const [form, setForm] = useState(INITIAL);
  // The last search that succeeded: what the map and the table show.
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [trips, setTrips] = useState(NO_TRIPS);
  const [selectedTripId, setSelectedTripId] = useState("");
  // The road route of the selected trip: { tripId, line, meters, seconds } or { tripId, failed: true }.
  const [route, setRoute] = useState(null);

  const selectedTrip = trips.find((trip) => trip.id === Number(selectedTripId)) ?? null;
  const selectedRoute = route?.tripId === selectedTrip?.id ? route : null;

  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  const search = (params) => {
    nearestCampsites(params)
      .then((json) => {
        setResult({
          origin: { lat: Number(params.lat), lng: Number(params.lng) },
          radiusKm: Number(params.radius_km) || 0,
          campsites: json.data,
        });
        setError(null);
      })
      .catch(setError);
  };

  useEffect(() => {
    search(INITIAL);
    listTrips({ per_page: 100 })
      .then((json) => setTrips(json.data.filter((trip) => trip.start_latitude != null)))
      .catch(setError);
  }, []);

  // Selecting a trip searches around its destination and loads its road route.
  const selectTrip = (id) => {
    setSelectedTripId(String(id));
    const trip = trips.find((candidate) => candidate.id === Number(id));
    if (!trip) return;

    const next = {
      ...form,
      lat: String(trip.end_latitude),
      lng: String(trip.end_longitude),
      radius_km: form.radius_km || TRIP_RADIUS_KM,
    };
    setForm(next);
    search(next);

    roadRoute(trip)
      .then((found) => setRoute({ tripId: trip.id, ...found }))
      .catch(() => setRoute({ tripId: trip.id, failed: true }));
  };

  const submit = (event) => {
    event.preventDefault();
    search(form);
  };

  const searchAt = (lat, lng) => {
    const next = { ...form, lat: lat.toFixed(5), lng: lng.toFixed(5) };
    setForm(next);
    search(next);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage("This browser cannot share your location. Enter the coordinates instead.");
      return;
    }
    setLocationMessage("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocationMessage("");
        searchAt(coords.latitude, coords.longitude);
      },
      () => setLocationMessage("Could not get your location. Enter the coordinates instead.")
    );
  };

  return (
    <section>
      <div className="toolbar">
        <label>
          Trip
          <select value={selectedTripId} onChange={(event) => selectTrip(event.target.value)}>
            <option value="">Choose a trip to see its route</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.name}
              </option>
            ))}
          </select>
        </label>
        {selectedRoute?.line && (
          <p className="muted route-summary">
            {formatDistance(selectedRoute.meters)} by road · about {formatDuration(selectedRoute.seconds)}
          </p>
        )}
        {selectedRoute?.failed && (
          <p className="muted route-summary">Road route unavailable. Showing a straight line instead.</p>
        )}
      </div>

      <form className="toolbar" onSubmit={submit}>
        <label>
          Latitude
          <input type="number" step="any" min="-90" max="90" value={form.lat} onChange={update("lat")} required />
        </label>
        <label>
          Longitude
          <input type="number" step="any" min="-180" max="180" value={form.lng} onChange={update("lng")} required />
        </label>
        <label>
          Radius (km)
          <input type="number" step="any" min="0" placeholder="Any" value={form.radius_km} onChange={update("radius_km")} />
        </label>
        <label>
          Results
          <input type="number" min="1" max="50" value={form.limit} onChange={update("limit")} />
        </label>
        <button className="primary">Search</button>
        <button type="button" onClick={useMyLocation}>
          Use my location
        </button>
      </form>

      <p className="muted hint">Blue rings are trip destinations: click one to see its route. Click anywhere else on the map to search around that point.</p>
      {locationMessage && <p className="muted">{locationMessage}</p>}
      <FieldErrors error={error} />

      <CampsiteMap
        origin={result?.origin ?? { lat: Number(INITIAL.lat), lng: Number(INITIAL.lng) }}
        radiusKm={result?.radiusKm ?? 0}
        campsites={result?.campsites ?? NO_CAMPSITES}
        trips={trips}
        selectedTrip={selectedTrip}
        routeLine={selectedRoute?.line ?? null}
        onPick={searchAt}
        onSelectTrip={selectTrip}
      />

      {result && result.campsites.length === 0 && (
        <p className="muted">No campsites found. Try a larger radius.</p>
      )}

      {result && result.campsites.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Campsite</th>
              <th>Distance</th>
              <th>Coordinates</th>
            </tr>
          </thead>
          <tbody>
            {result.campsites.map((campsite) => (
              <tr key={campsite.id}>
                <td>
                  <div className="campsite-name">
                    {campsite.image_url ? (
                      <img className="thumb" src={campsite.image_url} alt="" loading="lazy" />
                    ) : (
                      <span className="thumb thumb-empty" aria-hidden="true">No photo</span>
                    )}
                    {campsite.name}
                  </div>
                </td>
                <td>{formatDistance(campsite.distance_meters)}</td>
                <td>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${campsite.latitude}&mlon=${campsite.longitude}#map=13/${campsite.latitude}/${campsite.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {campsite.latitude}, {campsite.longitude}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

// Stable empty lists, so the map is not redrawn on every render before the data arrives.
const NO_CAMPSITES = [];
const NO_TRIPS = [];

// Radius used when a trip is selected and no radius has been entered.
const TRIP_RADIUS_KM = "100";
