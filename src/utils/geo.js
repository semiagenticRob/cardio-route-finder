export function randomPointInRadius(centerLng, centerLat, radiusMeters) {
  const r = radiusMeters * Math.sqrt(Math.random());
  const theta = Math.random() * 2 * Math.PI;
  const latOffset = (r * Math.cos(theta)) / 111320;
  const lngOffset = (r * Math.sin(theta)) / (111320 * Math.cos((centerLat * Math.PI) / 180));
  return [centerLng + lngOffset, centerLat + latOffset];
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
