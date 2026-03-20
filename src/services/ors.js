import { ACTIVITY_PROFILES, PREFERENCE_WEIGHTS } from '../constants/ors.js';
import { pointAtBearing, reverseCoords, stitchCoords } from '../utils/geo.js';

const ORS_BASE = 'https://api.openrouteservice.org/v2/directions';
const API_KEY = import.meta.env.VITE_ORS_API_KEY;

function getProfile(activity, preferences) {
  const surface = preferences.trail ? 'trail' : 'road';
  return ACTIVITY_PROFILES[activity]?.[surface] || 'foot-walking';
}

function buildWeightings(preferences) {
  const weightings = {};
  const avoid_features = [];
  // High quiet baseline — strongly prefers calmer, more direct roads to minimize turns
  let quietBonus = 0.8;

  if (preferences.shade) Object.assign(weightings, { green: PREFERENCE_WEIGHTS.shade.green });
  if (preferences.traffic) {
    quietBonus += PREFERENCE_WEIGHTS.traffic.quiet;
    avoid_features.push(...PREFERENCE_WEIGHTS.traffic.avoid_features);
  }
  if (preferences.fewerStoplights) quietBonus += PREFERENCE_WEIGHTS.fewerStoplights.quiet;
  weightings.quiet = Math.min(quietBonus, 1);

  return { weightings, avoid_features };
}

function buildRoundTripPayload(startPoint, distanceMeters, preferences, seed) {
  const basePoints = preferences.mountainous ? 5 : 3;
  const { weightings, avoid_features } = buildWeightings(preferences);
  const options = {
    round_trip: { length: Math.round(distanceMeters), points: basePoints, seed },
  };
  if (avoid_features.length > 0) options.avoid_features = avoid_features;
  if (Object.keys(weightings).length > 0) options.weightings = weightings;
  return { coordinates: [startPoint], options, elevation: true, instructions: true };
}

function buildDirectionsPayload(coordinates, preferences) {
  const { weightings, avoid_features } = buildWeightings(preferences);
  const options = {};
  if (avoid_features.length > 0) options.avoid_features = avoid_features;
  // Point-to-point directions uses profile_params.weightings (not options.weightings)
  if (Object.keys(weightings).length > 0) {
    options.profile_params = { weightings };
  }
  return {
    coordinates,
    ...(Object.keys(options).length > 0 ? { options } : {}),
    elevation: true,
    instructions: true,
  };
}

function buildSyntheticFeature(coords, totalDistance, totalAscent, totalDescent) {
  return {
    type: 'Feature',
    geometry: { type: 'LineString', coordinates: coords },
    properties: {
      summary: { distance: totalDistance },
      ascent: totalAscent,
      descent: totalDescent,
    },
  };
}

async function callORS(profile, payload) {
  const res = await fetch(`${ORS_BASE}/${profile}/geojson`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: API_KEY },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `ORS error ${res.status}`);
  }
  return res.json();
}

// Route to a waypoint and correct its position if the routed distance misses the target.
// Keeps the same bearing, scales the straight-line distance by (target / actual).
// Returns the best feature (whichever leg is closest to targetMeters).
async function routeToTarget(profile, startPoint, targetMeters, theta, preferences) {
  const wp1 = pointAtBearing(startPoint[0], startPoint[1], targetMeters, theta);
  const result1 = await callORS(profile, buildDirectionsPayload([startPoint, wp1], preferences));
  const feature1 = result1.features?.[0];
  if (!feature1) throw new Error('No route returned');

  const actual1 = feature1.properties.summary?.distance ?? targetMeters;
  if (actual1 === 0) return feature1;

  // Scale the straight-line distance so the routed distance better matches the target
  const corrected = targetMeters * (targetMeters / actual1);
  const wp2 = pointAtBearing(startPoint[0], startPoint[1], corrected, theta);
  const result2 = await callORS(profile, buildDirectionsPayload([startPoint, wp2], preferences));
  const feature2 = result2.features?.[0];
  if (!feature2) return feature1;

  const actual2 = feature2.properties.summary?.distance ?? 0;
  const err1 = Math.abs(actual1 - targetMeters);
  const err2 = Math.abs(actual2 - targetMeters);
  return err2 < err1 ? feature2 : feature1;
}

export async function fetchLoop(startPoint, distanceMeters, activity, preferences, seed) {
  const profile = getProfile(activity, preferences);
  const payload = buildRoundTripPayload(startPoint, distanceMeters, preferences, seed);
  const result = await callORS(profile, payload);
  const feature = result.features?.[0];
  if (!feature) throw new Error('No loop route returned');
  return feature;
}

export async function fetchOutAndBack(startPoint, distanceMeters, activity, preferences) {
  const profile = getProfile(activity, preferences);
  const theta = Math.random() * 2 * Math.PI;
  const stemFeature = await routeToTarget(profile, startPoint, distanceMeters / 2, theta, preferences);

  const outCoords = stemFeature.geometry.coordinates;
  const stemDist = stemFeature.properties.summary?.distance ?? distanceMeters / 2;
  const stemAscent = stemFeature.properties.ascent ?? 0;
  const stemDescent = stemFeature.properties.descent ?? 0;

  return buildSyntheticFeature(
    stitchCoords(outCoords, reverseCoords(outCoords)),
    stemDist * 2,
    stemAscent + stemDescent,
    stemDescent + stemAscent,
  );
}

export async function fetchLollipop(startPoint, distanceMeters, activity, preferences, seed) {
  const targetStemDist = distanceMeters * 0.25;
  const targetLoopDist = distanceMeters - targetStemDist * 2;
  if (targetLoopDist < 500) throw new Error('Distance too short for a lollipop route');

  const profile = getProfile(activity, preferences);
  const theta = Math.random() * 2 * Math.PI;

  // Route the stem with distance correction
  const stemFeature = await routeToTarget(profile, startPoint, targetStemDist, theta, preferences);
  const stemEndpoint = stemFeature.geometry.coordinates.at(-1).slice(0, 2);

  // Route the loop from the actual stem endpoint
  const loopResult = await callORS(
    profile,
    buildRoundTripPayload(stemEndpoint, targetLoopDist, preferences, seed),
  );
  const loopFeature = loopResult.features?.[0];
  if (!loopFeature) throw new Error('No lollipop loop returned');

  const stemCoords = stemFeature.geometry.coordinates;
  const loopCoords = loopFeature.geometry.coordinates;
  const allCoords = stitchCoords(stitchCoords(stemCoords, loopCoords), reverseCoords(stemCoords));

  const stemDist    = stemFeature.properties.summary?.distance ?? targetStemDist;
  const loopDist    = loopFeature.properties.summary?.distance ?? targetLoopDist;
  const stemAscent  = stemFeature.properties.ascent ?? 0;
  const stemDescent = stemFeature.properties.descent ?? 0;
  const loopAscent  = loopFeature.properties.ascent ?? 0;
  const loopDescent = loopFeature.properties.descent ?? 0;

  return buildSyntheticFeature(
    allCoords,
    stemDist * 2 + loopDist,
    stemAscent + loopAscent + stemDescent,
    stemDescent + loopDescent + stemAscent,
  );
}
