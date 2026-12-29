import { useEffect, useState } from "react";
import { nearestCampsites } from "./api.js";
import CampsiteMap from "./CampsiteMap.jsx";
import { formatDistance } from "./format.js";
import FieldErrors from "./FieldErrors.jsx";

// Grand Canyon Village, so the seeded campsites give results straight away.
const INITIAL = { lat: "36.0544", lng: "-112.1401", radius_km: "", limit: "10" };

export default function Campsites() {
  const [form, setForm] = useState(INITIAL);
  // The last search that succeeded: what the map and the table show.
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [locationMessage, setLocationMessage] = useState("");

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
  }, []);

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

      <p className="muted hint">Click the map to search around that point.</p>
      {locationMessage && <p className="muted">{locationMessage}</p>}
      <FieldErrors error={error} />

      <CampsiteMap
        origin={result?.origin ?? { lat: Number(INITIAL.lat), lng: Number(INITIAL.lng) }}
        radiusKm={result?.radiusKm ?? 0}
        campsites={result?.campsites ?? NO_CAMPSITES}
        onPick={searchAt}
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

// A stable empty list, so the map is not redrawn on every render before the first search.
const NO_CAMPSITES = [];
