import { useEffect, useState } from "react";
import { getTrip, listTrips } from "./api.js";
import FieldErrors from "./FieldErrors.jsx";

const PER_PAGE = 6;

export default function Trips() {
  const [filters, setFilters] = useState({ search: "", min_rating: "", sort: "" });
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let ignore = false;
    // Wait briefly so typing in the search box does not send a request per key.
    const timer = setTimeout(() => {
      listTrips({ ...filters, page, per_page: PER_PAGE })
        .then((json) => {
          if (ignore) return;
          setResult(json);
          setError(null);
        })
        .catch((e) => !ignore && setError(e));
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filters, page]);

  const updateFilter = (key) => (event) => {
    setFilters({ ...filters, [key]: event.target.value });
    setPage(1);
  };

  const openTrip = (id) => {
    getTrip(id).then(setSelected).catch(setError);
  };

  return (
    <section>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Search by name"
          aria-label="Search by name"
          value={filters.search}
          onChange={updateFilter("search")}
        />
        <select aria-label="Minimum rating" value={filters.min_rating} onChange={updateFilter("min_rating")}>
          <option value="">Any rating</option>
          {[2, 3, 4, 5].map((rating) => (
            <option key={rating} value={rating}>
              {rating}+ stars
            </option>
          ))}
        </select>
        <select aria-label="Sort" value={filters.sort} onChange={updateFilter("sort")}>
          <option value="">Name A–Z</option>
          <option value="rating_desc">Highest rated</option>
          <option value="rating_asc">Lowest rated</option>
        </select>
      </div>

      <FieldErrors error={error} />

      {result && result.data.length === 0 && <p className="muted">No trips match these filters.</p>}

      <div className="grid">
        {result?.data.map((trip) => (
          <button key={trip.id} className="card" onClick={() => openTrip(trip.id)}>
            <img src={trip.image_url} alt="" loading="lazy" />
            <div className="card-body">
              <h2>{trip.name}</h2>
              <Rating value={trip.rating} />
              <p>{trip.short_description}</p>
            </div>
          </button>
        ))}
      </div>

      {result && result.meta.total_pages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {result.meta.current_page} of {result.meta.total_pages} · {result.meta.total_count} trips
          </span>
          <button disabled={page >= result.meta.total_pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <article className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <img src={selected.image_url} alt="" />
            <div className="card-body">
              <h2>{selected.name}</h2>
              <Rating value={selected.rating} />
              <p>{selected.long_description}</p>
              <button onClick={() => setSelected(null)}>Close</button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}

function Rating({ value }) {
  return (
    <span className="rating" aria-label={`${value} out of 5`}>
      {"★".repeat(value)}
      <span className="rating-empty">{"★".repeat(5 - value)}</span>
    </span>
  );
}
