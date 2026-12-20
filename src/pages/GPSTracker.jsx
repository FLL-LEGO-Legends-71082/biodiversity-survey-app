import { useEffect, useRef, useState } from "react";
import TrackerMap from "../components/TrackerMap";
import "./GPSTracker.css";

const EARTH_RADIUS = 6371000;
const RAD = Math.PI / 180;
const MIN_MOVEMENT = 5; // meters
const BOUNDARY_ACCURACY = 15;
const CLOSE_DISTANCE = 10;

function localDate() {
  const date = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
}

function distanceMeters(a, b) {
  const dLat = (b[0] - a[0]) * RAD;
  const dLng = (b[1] - a[1]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) *
    Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(Math.min(1, h)));
}

// Convert GPS coordinates into local east/north coordinates (meters).
// This approximation is suitable for small field-survey areas.
function toLocalXY(points) {
  const [lat0, lng0] = points[0];
  return points.map(([lat, lng]) => [
    EARTH_RADIUS * RAD * (((lng - lng0 + 540) % 360) - 180) * Math.cos(lat0 * RAD),
    EARTH_RADIUS * RAD * (lat - lat0)
  ]);
}

// Shoelace formula: calculate the area of a closed polygon in m².
function polygonArea(xy) {
  let sum = 0;
  for (let i = 0; i < xy.length; i++) {
    const [x1, y1] = xy[i];
    const [x2, y2] = xy[(i + 1) % xy.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

function segmentsIntersect(a, b, c, d) {
  const cross = (p, q, r) =>
    (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const sign = (x) => Math.abs(x) < 1e-7 ? 0 : Math.sign(x);
  const within = (p, q, r) =>
    r[0] >= Math.min(p[0], q[0]) - 1e-7 &&
    r[0] <= Math.max(p[0], q[0]) + 1e-7 &&
    r[1] >= Math.min(p[1], q[1]) - 1e-7 &&
    r[1] <= Math.max(p[1], q[1]) + 1e-7;
  const o1 = sign(cross(a, b, c)), o2 = sign(cross(a, b, d));
  const o3 = sign(cross(c, d, a)), o4 = sign(cross(c, d, b));
  return (o1 * o2 < 0 && o3 * o4 < 0) ||
    (o1 === 0 && within(a, b, c)) || (o2 === 0 && within(a, b, d)) ||
    (o3 === 0 && within(c, d, a)) || (o4 === 0 && within(c, d, b));
}

function crossesItself(xy) {
  const n = xy.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      // Adjacent edges share a vertex and are allowed to touch.
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      if (segmentsIntersect(xy[i], xy[(i + 1) % n], xy[j], xy[(j + 1) % n])) {
        return true;
      }
    }
  }
  return false;
}

function makeCoverage(path) {
  if (path.length < 3) {
    return { error: "Record at least three distinct boundary points." };
  }
  if (distanceMeters(path[0], path[path.length - 1]) > CLOSE_DISTANCE) {
    return { error: "Return within 10 meters of the starting point before finishing." };
  }

  // Leaflet closes the polygon automatically. Avoid a duplicate endpoint.
  const boundary = path.slice();
  if (distanceMeters(boundary[0], boundary[boundary.length - 1]) < 0.1) {
    boundary.pop();
  }
  if (boundary.length < 3) return { error: "Record at least three distinct boundary points." };
  const xy = toLocalXY(boundary);
  if (crossesItself(xy)) {
    return { error: "The boundary crosses itself. Clear the path and walk around the outside edge without crossing it." };
  }
  const area = polygonArea(xy);
  if (area < 1) return { error: "The boundary does not enclose a measurable area." };
  return { boundary, area };
}

export default function GPSTracker() {
  const [position, setPosition] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [path, setPath] = useState([]);
  const [tracking, setTracking] = useState(false);
  const [follow, setFollow] = useState(true);
  const [error, setError] = useState("");
  const [speciesName, setSpeciesName] = useState("");
  const [surveyDate, setSurveyDate] = useState(localDate);
  const [coverage, setCoverage] = useState(null);

  const watchId = useRef(null);
  const lastTimestamp = useRef(0);
  const pathRef = useRef([]);
  const generation = useRef(0);
  const awaitingResume = useRef(false);

  function stopTracking() {
    generation.current++;
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setTracking(false);
  }

  function startTracking() {
    if (watchId.current !== null || coverage) return;
    if (!speciesName.trim() || !surveyDate) {
      setError("Enter a species name and survey date before recording a boundary.");
      return;
    }
    if (!window.isSecureContext || !navigator.geolocation) {
      setError("GPS requires a supported browser and HTTPS (or localhost).");
      return;
    }

    setError("");
    const token = ++generation.current;
    watchId.current = navigator.geolocation.watchPosition(
      (result) => {
        if (token !== generation.current) return;
        const { latitude, longitude, accuracy: meters } = result.coords;
        if (result.timestamp <= lastTimestamp.current) return;
        lastTimestamp.current = result.timestamp;

        const point = [latitude, longitude];
        setPosition(point);
        setAccuracy(meters);
        setError("");

        // Show the latest fix, but only record sufficiently accurate points.
        if (!Number.isFinite(meters) || meters > BOUNDARY_ACCURACY) return;
        const oldPath = pathRef.current;
        const last = oldPath[oldPath.length - 1];
        // A resumed boundary must reconnect to the last recorded point.
        if (oldPath.length && awaitingResume.current) {
          if (distanceMeters(last, point) > CLOSE_DISTANCE) {
            setError("Return within 10 meters of the last recorded point to resume the boundary.");
            return;
          }
          awaitingResume.current = false;
        }
        if (last && distanceMeters(last, point) < MIN_MOVEMENT) return;

        const next = [...oldPath, point];
        pathRef.current = next;
        setPath(next);
      },
      (err) => {
        if (token !== generation.current) return;
        setError(err.message);
        if (err.code === 1) pauseTracking();
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );
    setTracking(true);
  }

  function pauseTracking() {
    if (pathRef.current.length) awaitingResume.current = true;
    stopTracking();
  }

  function clearPath() {
    stopTracking();
    pathRef.current = [];
    lastTimestamp.current = 0;
    awaitingResume.current = false;
    setPath([]);
    setCoverage(null);
    setPosition(null);
    setAccuracy(null);
    setError("");
  }

  function finishBoundary() {
    const result = makeCoverage(pathRef.current);
    if (result.error) {
      setError(result.error);
      return;
    }
    stopTracking();
    setError("");
    setCoverage(result);
  }

  useEffect(() => {
    return () => {
      generation.current++;
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
      }
    };
  }, []);

  const totalDistance = path.reduce((sum, point, i) =>
    i === 0 ? sum : sum + distanceMeters(path[i - 1], point), 0);
  const distanceToStart = path.length > 0
    ? distanceMeters(path[0], path[path.length - 1]) : null;
  const metadataLocked = tracking || path.length > 0;

  const status = coverage ? "Boundary complete" : tracking ? "Recording" : "Stopped";
  const statusClass = coverage ? "complete" : tracking ? "recording" : "idle";

  return (
    <main className="bs-tracker">
      <header className="bs-tracker-header">
        <div>
          <h1>Invasive Species Coverage Tracker</h1>
          <p>Map the boundary of a species population.</p>
        </div>
        <div className={`bs-status bs-status--${statusClass}`} role="status">
          <span className="bs-status-dot" aria-hidden="true" />
          {status}
        </div>
      </header>

      <div className="bs-tracker-layout">
        <section className="bs-panel bs-survey-panel" aria-labelledby="survey-heading">
          <h2 id="survey-heading">Survey details</h2>

          <div className="bs-form">
            <label htmlFor="bs-species">Species name</label>
            <input id="bs-species" type="text" value={speciesName}
              placeholder="e.g. Japanese barberry" disabled={metadataLocked}
              onChange={(e) => setSpeciesName(e.target.value)} />

            <label htmlFor="bs-date">Survey date</label>
            <input id="bs-date" type="date" value={surveyDate} disabled={metadataLocked}
              onChange={(e) => setSurveyDate(e.target.value)} />

          </div>

          <div className="bs-instructions">
            <strong>How to map a boundary</strong>
            <p>Walk around the outside edge of the population. Return within {CLOSE_DISTANCE} m of your starting point, then finish the boundary. Stay on safe, accessible ground.</p>
          </div>

          <div className="bs-actions">
            <button type="button" className="bs-btn bs-btn-primary"
              onClick={startTracking} disabled={tracking || !!coverage}>
              {path.length ? "Resume tracking" : "Start tracking"}
            </button>
            <button type="button" className="bs-btn bs-btn-secondary"
              onClick={pauseTracking} disabled={!tracking}>
              Stop tracking
            </button>
            <button type="button" className="bs-btn bs-btn-finish"
              onClick={finishBoundary} disabled={path.length < 3 || !!coverage}>
              Finish boundary
            </button>
            <button type="button" className="bs-btn bs-btn-reset"
              onClick={clearPath}>
              Clear path / New survey
            </button>
          </div>

          {metadataLocked && (
            <p className="bs-lock-note">Clear the path to change survey details.</p>
          )}
          {error && <p role="alert" className="bs-error">{error}</p>}
        </section>

        <section className="bs-map-column" aria-labelledby="map-heading">
          <div className="bs-metrics" aria-label="Survey statistics">
            <div className="bs-metric">
              <span>GPS points</span>
              <strong>{path.length}</strong>
            </div>
            <div className="bs-metric">
              <span>Distance walked</span>
              <strong>{totalDistance.toFixed(1)} <small>m</small></strong>
            </div>
            <div className="bs-metric">
              <span>GPS accuracy</span>
              <strong>{accuracy === null ? "—" : `±${accuracy.toFixed(1)}`}
                {accuracy !== null && <small> m</small>}</strong>
              {accuracy !== null && accuracy > BOUNDARY_ACCURACY && (
                <span className="bs-accuracy-warning">Too inaccurate to record</span>
              )}
            </div>
            <div className="bs-metric bs-metric-area">
              <span>Estimated coverage</span>
              <strong>{coverage ? coverage.area.toFixed(1) : "—"}
                <small> m²</small></strong>
            </div>
          </div>

          <div className="bs-panel bs-map-panel">
            <div className="bs-map-heading">
              <h2 id="map-heading">Survey map</h2>
              <label className="bs-follow">
                <input type="checkbox" checked={follow}
                  onChange={(e) => setFollow(e.target.checked)} />
                Follow my location
              </label>
            </div>
            <TrackerMap position={position} path={path} accuracy={accuracy} follow={follow}
              speciesName={speciesName} surveyDate={surveyDate} coverage={coverage} />
            <div className="bs-map-footer">
              <div className="bs-legend">
                <span><i className="bs-legend-path" aria-hidden="true" /> Walking path</span>
                <span><i className="bs-legend-boundary" aria-hidden="true" /> Coverage area</span>
              </div>
              {!coverage && distanceToStart !== null && (
                <span className="bs-closure">Distance to start: <strong>{distanceToStart.toFixed(1)} m</strong></span>
              )}
            </div>
          </div>
          {coverage && (
            <div className="bs-result" role="status">
              <strong>Boundary completed · {coverage.area.toFixed(1)} m²</strong>
              <div>{(coverage.area / 4046.8564224).toFixed(4)} acres · {(coverage.area / 10000).toFixed(4)} hectares</div>
              <small>GPS boundary estimate; species presence is not confirmed throughout the enclosed region.</small>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
