import { useEffect } from "react";
import {
  MapContainer, TileLayer, Marker, Circle, CircleMarker, Polyline,
  Polygon, Popup, useMap
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

// Keep this outside TrackerMap so React does not remount it on every GPS update.
function FollowLocation({ position, follow, coverage }) {
  const map = useMap();
  useEffect(() => {
    if (coverage) {
      map.fitBounds(coverage.boundary, { padding: [35, 35], maxZoom: 19 });
    } else if (follow && position) {
      map.panTo(position);
    }
  }, [map, position, follow, coverage]);
  return null;
}

export default function TrackerMap({
  position, path = [], accuracy, follow, speciesName, surveyDate,
  coverage = null
}) {
  return (
    <div className="bs-leaflet-wrap">
      <div className="bs-map-label">
        <strong>{speciesName || "No species selected"}</strong>
        <span>{surveyDate}</span>
        {coverage && <span>{coverage.area.toFixed(1)} m²</span>}
      </div>

      <MapContainer center={[39.27, -76.8]} zoom={16} className="bs-leaflet-map">
        <TileLayer attribution="&copy; OpenStreetMap contributors"
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {coverage && (
          <Polygon positions={coverage.boundary}
            pathOptions={{ color: "#268247", fillColor: "#49a96b", fillOpacity: 0.3, weight: 3 }}>
            <Popup>
              <strong>{speciesName}</strong><br />
              {surveyDate}<br />
              Estimated coverage: {coverage.area.toFixed(1)} m²
            </Popup>
          </Polygon>
        )}

        {path.length >= 2 && (
          <Polyline positions={path} pathOptions={{ color: "#2563eb", weight: 4 }} />
        )}

        {path.length > 0 && (
          <CircleMarker center={path[0]} radius={7}
            pathOptions={{ color: "#187143", fillColor: "white", fillOpacity: 1, weight: 3 }}>
            <Popup>Boundary starting point</Popup>
          </CircleMarker>
        )}

        {position && (
          <>
            <Marker position={position}><Popup>Latest GPS location</Popup></Marker>
            {Number.isFinite(accuracy) && (
              <Circle center={position} radius={accuracy}
                pathOptions={{ color: "#2563eb", fillOpacity: 0.1 }} />
            )}
          </>
        )}

        <FollowLocation position={position} follow={follow} coverage={coverage} />
      </MapContainer>
    </div>
  );
}
