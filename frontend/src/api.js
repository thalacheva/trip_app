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

// Road route between a trip's start and end point, from the public OSRM demo server.
// Resolves to { line: [[lat, lng], ...], meters, seconds }.
export async function roadRoute(trip) {
  const points = `${trip.start_longitude},${trip.start_latitude};${trip.end_longitude},${trip.end_latitude}`;
  const response = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${points}?overview=full&geometries=geojson`
  );
  const json = await response.json();
  if (!response.ok || json.code !== "Ok") throw new Error("No road route found");

  const [route] = json.routes;
  return {
    line: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    meters: Math.round(route.distance),
    seconds: route.duration,
  };
}
