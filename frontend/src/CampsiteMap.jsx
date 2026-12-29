import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatDistance } from "./format.js";

const CAMPSITE_STYLE = { radius: 8, color: "#ffffff", weight: 2, fillColor: "#2f6b4f", fillOpacity: 1 };
const ORIGIN_STYLE = { radius: 7, color: "#ffffff", weight: 2, fillColor: "#c2452d", fillOpacity: 1 };
const RADIUS_STYLE = { color: "#c2452d", weight: 1, fillOpacity: 0.05, interactive: false };

// Shows the search point and the campsites found around it.
// Clicking the map calls onPick with the clicked coordinates.
export default function CampsiteMap({ origin, radiusKm, campsites, onPick }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    const map = L.map(containerRef.current).setView([origin.lat, origin.lng], 9);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    map.on("click", (event) => onPickRef.current(event.latlng.lat, event.latlng.lng));

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    return () => map.remove();
    // The map is created once; later changes are drawn by the effect below.
  }, []);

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

    if (campsites.length > 0 || radiusKm > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
    } else {
      map.setView(originPoint, map.getZoom());
    }
  }, [origin.lat, origin.lng, radiusKm, campsites]);

  return <div ref={containerRef} className="map" role="application" aria-label="Map of campsites" />;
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
