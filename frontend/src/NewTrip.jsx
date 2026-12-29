import { useState } from "react";
import { createTrip } from "./api.js";
import FieldErrors from "./FieldErrors.jsx";

const EMPTY = {
  name: "",
  image_url: "",
  short_description: "",
  long_description: "",
  rating: 5,
  start_latitude: "",
  start_longitude: "",
  end_latitude: "",
  end_longitude: "",
};

const ROUTE_FIELDS = [
  { key: "start_latitude", label: "Start latitude", limit: 90 },
  { key: "start_longitude", label: "Start longitude", limit: 180 },
  { key: "end_latitude", label: "End latitude", limit: 90 },
  { key: "end_longitude", label: "End longitude", limit: 180 },
];

export default function NewTrip({ onCreated }) {
  const [trip, setTrip] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (key) => (event) => setTrip({ ...trip, [key]: event.target.value });

  const submit = (event) => {
    event.preventDefault();
    setSaving(true);
    // Empty route fields are sent as null, so a trip can be saved without a route.
    const route = Object.fromEntries(
      ROUTE_FIELDS.map(({ key }) => [key, trip[key] === "" ? null : Number(trip[key])])
    );
    createTrip({ ...trip, ...route, rating: Number(trip.rating) })
      .then(onCreated)
      .catch(setError)
      .finally(() => setSaving(false));
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Name
        <input value={trip.name} onChange={update("name")} maxLength={100} required />
      </label>
      <label>
        Image URL
        <input type="url" value={trip.image_url} onChange={update("image_url")} maxLength={100} required />
      </label>
      <label>
        Short description
        <input value={trip.short_description} onChange={update("short_description")} maxLength={255} required />
      </label>
      <label>
        Long description
        <textarea value={trip.long_description} onChange={update("long_description")} maxLength={500} rows={5} required />
      </label>
      <label>
        Rating
        <select value={trip.rating} onChange={update("rating")}>
          {[1, 2, 3, 4, 5].map((rating) => (
            <option key={rating}>{rating}</option>
          ))}
        </select>
      </label>

      <fieldset>
        <legend>Route (optional)</legend>
        <div className="route-fields">
          {ROUTE_FIELDS.map(({ key, label, limit }) => (
            <label key={key}>
              {label}
              <input type="number" step="any" min={-limit} max={limit} value={trip[key]} onChange={update(key)} />
            </label>
          ))}
        </div>
      </fieldset>

      <FieldErrors error={error} />

      <button className="primary" disabled={saving}>
        {saving ? "Saving…" : "Add trip"}
      </button>
    </form>
  );
}
