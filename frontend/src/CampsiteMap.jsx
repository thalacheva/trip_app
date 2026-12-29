import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatDistance } from "./format.js";

const CAMPSITE_STYLE = { radius: 8, color: "#ffffff", weight: 2, fillColor: "#2f6b4f", fillOpacity: 1 };
const ORIGIN_STYLE = { radius: 7, color: "#ffffff", weight: 2, fillColor: "#c2452d", fillOpacity: 1 };
const RADIUS_STYLE = { color: "#c2452d", weight: 1, fillOpacity: 0.05, interactive: false };
const ROUTE_STYLE = { color: "#2b5fa8", weight: 3, opacity: 0.45, dashArray: "6 6" };
const ROUTE_HIT_STYLE = { weight: 18, opacity: 0 };
const TRIP_STYLE = { radius: 5, color: "#2b5fa8", weight: 2, fillColor: "#ffffff", fillOpacity: 1 };
const SELECTED_ROUTE_STYLE = { color: "#2b5fa8", weight: 5, opacity: 0.9 };
const ROUTE_END_STYLE = { radius: 6, color: "#2b5fa8", weight: 2, fillColor: "#ffffff", fillOpacity: 1 };

// Shows trip routes, the search point and the campsites found around it.
// Clicking a route calls onSelectTrip; clicking anywhere else calls onPick with the coordinates.
export default function CampsiteMap({ origin, radiusKm, campsites, trips, selectedTrip, routeLine, onPick, onSelectTrip }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const routesRef = useRef(null);
  const handlersRef = useRef({ onPick, onSelectTrip });
  handlersRef.current = { onPick, onSelectTrip };

  useEffect(() => {
    const map = L.map(containerRef.current).setView([origin.lat, origin.lng], 9);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    map.on("click", (event) => handlersRef.current.onPick(event.latlng.lat, event.latlng.lng));

    mapRef.current = map;
    routesRef.current = L.layerGroup().addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    return () => map.remove();
    // The map is created once; later changes are drawn by the effects below.
  }, []);

  // Trip routes: every trip as a faint straight line, the selected one in bold.
  useEffect(() => {
    const routes = routesRef.current;
    routes.clearLayers();

    trips.forEach((trip) => {
      if (trip.id === selectedTrip?.id) return;

      const line = straightLine(trip);
      const select = (event) => {
        L.DomEvent.stopPropagation(event);
        handlersRef.current.onSelectTrip(trip.id);
      };

      L.polyline(line, { ...ROUTE_STYLE, interactive: false }).addTo(routes);
      // A wide invisible line and a marker at the destination, so the route is easy to click.
      L.polyline(line, ROUTE_HIT_STYLE).bindTooltip(trip.name, { sticky: true }).on("click", select).addTo(routes);
      L.circleMarker(line[1], TRIP_STYLE).bindTooltip(trip.name).on("click", select).addTo(routes);
    });

    if (selectedTrip) {
      const line = routeLine ?? straightLine(selectedTrip);
      L.polyline(line, { ...SELECTED_ROUTE_STYLE, interactive: false }).addTo(routes);
      L.circleMarker(line[0], ROUTE_END_STYLE).bindTooltip(`Start of ${selectedTrip.name}`).addTo(routes);
      L.circleMarker(line[line.length - 1], ROUTE_END_STYLE).bindTooltip(selectedTrip.name).addTo(routes);
    }
  }, [trips, selectedTrip, routeLine]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    layer.clearLayers();

    const originPoint = [origin.lat, origin.lng];
    const bounds = L.latLngBounds([originPoint]);

    if (radiusKm > 0) {
      const circle = L.circle(originPoint, { ...RADIUS_STYLE, radius: radiusKm * 1000 }).addTo(layer);
      bounds.extend(circle.getBounds());
    }

    campsites.forEach((campsite) => {
      const point = [campsite.latitude, campsite.longitude];
      L.circleMarker(point, CAMPSITE_STYLE)
        .bindPopup(popupContent(campsite), { minWidth: 220 })
        .bindTooltip(campsite.name)
        .addTo(layer);
      bounds.extend(point);
    });

    // Drawn last so nearby campsites do not cover it.
    L.circleMarker(originPoint, ORIGIN_STYLE).bindTooltip("Search point").addTo(layer);

    if (selectedTrip) bounds.extend(routeLine ?? straightLine(selectedTrip));

    if (campsites.length > 0 || radiusKm > 0 || selectedTrip) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
    } else {
      map.setView(originPoint, map.getZoom());
    }
  }, [origin.lat, origin.lng, radiusKm, campsites, selectedTrip, routeLine]);

  return <div ref={containerRef} className="map" role="application" aria-label="Map of trip routes and campsites" />;
}

function straightLine(trip) {
  return [
    [trip.start_latitude, trip.start_longitude],
    [trip.end_latitude, trip.end_longitude],
  ];
}

// Built with DOM nodes rather than an HTML string, so campsite names are never parsed as markup.
function popupContent(campsite) {
  const content = document.createElement("div");
  content.className = "popup";

  if (campsite.image_url) {
    const image = document.createElement("img");
    image.src = campsite.image_url;
    image.alt = "";
    content.append(image);
  }

  const name = document.createElement("strong");
  name.textContent = campsite.name;
  const distance = document.createElement("span");
  distance.textContent = formatDistance(campsite.distance_meters);
  content.append(name, distance);

  return content;
}
