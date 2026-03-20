const BASE = 'https://api.mapbox.com/geocoding/v5/mapbox.places';
const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

export async function suggest(query) {
  if (!query || query.length < 2) return [];
  const url = `${BASE}/${encodeURIComponent(query)}.json?access_token=${TOKEN}&autocomplete=true&types=address,place,poi&limit=5`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  return data.features.map((f) => ({
    id: f.id,
    label: f.place_name,
    center: f.center, // [lng, lat]
  }));
}

export async function forwardGeocode(query) {
  const results = await suggest(query);
  return results[0] || null;
}
