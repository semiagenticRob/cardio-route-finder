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

export const PACE_MIN_PER_METER = {
  running: 0.005,   // ~8 min/km
  cycling: 0.002,   // ~2 min/km
};

export const PREFERENCE_WEIGHTS = {
  shade: { green: 0.8 },
  traffic: { quiet: 0.5, avoid_features: ['highways'] },
fewerStoplights: { quiet: 0.25 },
  mountainous: { extraPoints: 2 },
};

export const ROUTE_TYPES = ['loop', 'lollipop', 'outAndBack'];

export const ROUTE_TYPE_LABELS = {
  loop: 'Loop',
  lollipop: 'Lollipop',
  outAndBack: 'Out & Back',
};

export const TOLERANCE_OPTIONS = [
  { label: '±¼', value: 0.25 },
  { label: '±½', value: 0.5 },
  { label: '±¾', value: 0.75 },
  { label: '±1',  value: 1 },
];

// Distribute 5 candidate slots across the selected route types (round-robin)
export function distributeTypes(selectedTypes) {
  if (selectedTypes.length === 0) return [];
  return Array.from({ length: 5 }, (_, i) => selectedTypes[i % selectedTypes.length]);
}
