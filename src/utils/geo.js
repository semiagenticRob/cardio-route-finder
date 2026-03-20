export function randomPointInRadius(centerLng, centerLat, radiusMeters) {
  const r = radiusMeters * Math.sqrt(Math.random());
  const theta = Math.random() * 2 * Math.PI;
  const latOffset = (r * Math.cos(theta)) / 111320;
  const lngOffset = (r * Math.sin(theta)) / (111320 * Math.cos((centerLat * Math.PI) / 180));
  return [centerLng + lngOffset, centerLat + latOffset];
}

// Pick a point exactly distanceMeters away at a specific bearing (radians)
export function pointAtBearing(centerLng, centerLat, distanceMeters, thetaRad) {
  const latOffset = (distanceMeters * Math.cos(thetaRad)) / 111320;
  const lngOffset = (distanceMeters * Math.sin(thetaRad)) / (111320 * Math.cos((centerLat * Math.PI) / 180));
  return [centerLng + lngOffset, centerLat + latOffset];
}

// Pick a point exactly distanceMeters away in a random direction
export function randomPointAtDistance(centerLng, centerLat, distanceMeters) {
  return pointAtBearing(centerLng, centerLat, distanceMeters, Math.random() * 2 * Math.PI);
}

export function reverseCoords(coords) {
  return [...coords].reverse();
}

// Join two coordinate arrays, dropping the duplicate junction point
export function stitchCoords(coordsA, coordsB) {
  return [...coordsA, ...coordsB.slice(1)];
}

export function circlePolygon(centerLng, centerLat, radiusMeters, steps = 64) {
  const coords = [];
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * 2 * Math.PI;
    const latOffset = (radiusMeters * Math.cos(angle)) / 111320;
    const lngOffset =
      (radiusMeters * Math.sin(angle)) / (111320 * Math.cos((centerLat * Math.PI) / 180));
    coords.push([centerLng + lngOffset, centerLat + latOffset]);
  }
  return {
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates: [coords] },
    properties: {},
  };
}

// Bearing in degrees from point A [lng,lat] to B [lng,lat]
export function getBearing([lng1, lat1], [lng2, lat2]) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLng = toRad(lng2 - lng1);
  const lat1R = toRad(lat1);
  const lat2R = toRad(lat2);
  const y = Math.sin(dLng) * Math.cos(lat2R);
  const x = Math.cos(lat1R) * Math.sin(lat2R) - Math.sin(lat1R) * Math.cos(lat2R) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

// Approximate distance in meters between two [lng,lat] points
export function haversineDistance([lng1, lat1], [lng2, lat2]) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Count meaningful turns in a coordinate array.
// Downsamples to points ≥ minSegmentMeters apart to filter road-geometry noise,
// then counts bearing changes exceeding thresholdDeg.
export function countTurns(coords, thresholdDeg = 45, minSegmentMeters = 20) {
  if (coords.length < 3) return 0;

  // Downsample: keep only points that are far enough apart
  const filtered = [coords[0]];
  for (let i = 1; i < coords.length; i++) {
    if (haversineDistance(filtered[filtered.length - 1], coords[i]) >= minSegmentMeters) {
      filtered.push(coords[i]);
    }
  }

  let turns = 0;
  for (let i = 1; i < filtered.length - 1; i++) {
    const b1 = getBearing(filtered[i - 1], filtered[i]);
    const b2 = getBearing(filtered[i], filtered[i + 1]);
    let delta = Math.abs(b2 - b1);
    if (delta > 180) delta = 360 - delta;
    if (delta > thresholdDeg) turns++;
  }
  return turns;
}

export function metersToMiles(m) {
  return m / 1609.344;
}

export function metersToKm(m) {
  return m / 1000;
}

export function milesToMeters(mi) {
  return mi * 1609.344;
}

export function kmToMeters(km) {
  return km * 1000;
}

export function formatDistance(meters, unit) {
  if (unit === 'mi') return `${metersToMiles(meters).toFixed(1)} mi`;
  return `${metersToKm(meters).toFixed(1)} km`;
}

export function formatElevation(meters, unit) {
  if (unit === 'mi') return `+${Math.round(meters * 3.28084)} ft`;
  return `+${Math.round(meters)} m`;
}

export function formatTime(minutes) {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
