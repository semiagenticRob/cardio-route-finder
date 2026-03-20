import {
  ACTIVITY_PROFILES,
  SEEDS,
  PREFERENCE_WEIGHTS,
} from '../constants/ors.js';

const ORS_BASE = 'https://api.openrouteservice.org/v2/directions';
const API_KEY = import.meta.env.VITE_ORS_API_KEY;

function getProfile(activity, preferences) {
  const surface = preferences.trail ? 'trail' : 'road';
  return ACTIVITY_PROFILES[activity]?.[surface] || 'foot-walking';
}

function buildWeightings(preferences) {
  const weightings = {};
  const avoid_features = [];
  let quietBonus = 0;

  if (preferences.shade) Object.assign(weightings, { green: PREFERENCE_WEIGHTS.shade.green });
  if (preferences.traffic) {
    quietBonus += PREFERENCE_WEIGHTS.traffic.quiet;
    avoid_features.push(...PREFERENCE_WEIGHTS.traffic.avoid_features);
  }
  if (preferences.fewerTurns) quietBonus += PREFERENCE_WEIGHTS.fewerTurns.quiet;
  if (preferences.fewerStoplights) quietBonus += PREFERENCE_WEIGHTS.fewerStoplights.quiet;

  if (quietBonus > 0) weightings.quiet = Math.min(quietBonus, 1);

  return { weightings, avoid_features };
}

export function buildPayload(startPoint, distanceMeters, preferences, seed) {
  const basePoints = preferences.mountainous ? 7 : 5;
  const { weightings, avoid_features } = buildWeightings(preferences);

  const options = {
    round_trip: {
      length: Math.round(distanceMeters),
      points: basePoints,
      seed,
    },
  };

  if (avoid_features.length > 0) options.avoid_features = avoid_features;
  if (Object.keys(weightings).length > 0) options.weightings = weightings;

  return {
    coordinates: [startPoint],
    options,
    elevation: true,
  };
}

export async function fetchRoute(profile, payload) {
  const url = `${ORS_BASE}/${profile}/geojson`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: API_KEY,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `ORS error ${res.status}`);
  }

  return res.json();
}

export async function generateCandidates(startPoint, distanceMeters, activity, preferences) {
  const profile = getProfile(activity, preferences);

  const results = await Promise.allSettled(
    SEEDS.map((seed) => {
      const payload = buildPayload(startPoint, distanceMeters, preferences, seed);
      return fetchRoute(profile, payload);
    })
  );

  const candidates = [];
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r.status === 'fulfilled') {
      const feature = r.value.features?.[0];
      if (feature) {
        candidates.push({
          id: String.fromCharCode(65 + candidates.length), // A, B, C...
          seed: SEEDS[i],
          feature,
          summary: feature.properties.summary || {},
          ascent: feature.properties.ascent ?? 0,
          descent: feature.properties.descent ?? 0,
        });
      }
    }
  }

  return candidates;
}
