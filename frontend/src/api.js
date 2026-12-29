const BASE = "/api/v1";

export class ApiError extends Error {
  constructor(status, errors) {
    super(`Request failed with status ${status}`);
    this.status = status;
    // Field errors from the API: { field: ["message", ...] }
    this.errors = errors || {};
  }
}

async function request(path, { params, body } = {}) {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== "" && value != null) query.set(key, value);
  });
  const url = `${BASE}${path}${query.size ? `?${query}` : ""}`;

  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, json?.errors);
  return json;
}

export const listTrips = (params) => request("/trips", { params });
export const getTrip = (id) => request(`/trips/${id}`);
export const createTrip = (trip) => request("/trips", { body: { trip } });
export const nearestCampsites = (params) => request("/campsites/nearest", { params });
