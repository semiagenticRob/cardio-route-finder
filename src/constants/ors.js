export const SEEDS = [1, 42, 137, 256, 512];

export const ROUTE_COLORS = ['#e63946', '#2a9d8f', '#e9c46a', '#457b9d', '#a8dadc'];

export const ACTIVITY_PROFILES = {
  running: {
    road: 'foot-walking',
    trail: 'foot-hiking',
  },
  cycling: {
    road: 'cycling-road',
    trail: 'cycling-regular',
  },
};

// Estimated pace in minutes per meter for time estimates
export const PACE_MIN_PER_METER = {
  running: 0.005,   // ~8 min/km
  cycling: 0.002,   // ~2 min/km
};

export const PREFERENCE_WEIGHTS = {
  shade: { green: 0.8 },
  traffic: { quiet: 0.5, avoid_features: ['highways'] },
  fewerTurns: { quiet: 0.25 },
  fewerStoplights: { quiet: 0.25 },
  mountainous: { extraPoints: 2 }, // adds to base round_trip.points
};
