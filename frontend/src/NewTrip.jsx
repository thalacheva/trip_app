import { useState } from "react";
import { createTrip } from "./api.js";
import FieldErrors from "./FieldErrors.jsx";

const EMPTY = { name: "", image_url: "", short_description: "", long_description: "", rating: 5 };

export default function NewTrip({ onCreated }) {
  const [trip, setTrip] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (key) => (event) => setTrip({ ...trip, [key]: event.target.value });

  const submit = (event) => {
    event.preventDefault();
    setSaving(true);
    createTrip({ ...trip, rating: Number(trip.rating) })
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

      <FieldErrors error={error} />

      <button className="primary" disabled={saving}>
        {saving ? "Saving…" : "Add trip"}
      </button>
    </form>
  );
}
