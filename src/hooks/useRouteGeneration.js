import { useRouteMapper } from '../context/RouteMapperContext.jsx';
import { generateCandidates } from '../services/ors.js';
import { randomPointInRadius } from '../utils/geo.js';
import { milesToMeters, kmToMeters } from '../utils/geo.js';

export function useRouteGeneration() {
  const {
    startPoint,
    distance,
    unit,
    activity,
    preferences,
    radiusMode,
    radiusMeters,
    setCandidates,
    setSelectedId,
    setLoading,
    setError,
  } = useRouteMapper();

  async function generate() {
    if (!startPoint) {
      setError('Set a start point on the map first.');
      return;
    }

    const distanceMeters =
      unit === 'mi' ? milesToMeters(distance) : kmToMeters(distance);

    if (distanceMeters < 500) {
      setError('Distance must be at least 0.5 km / 0.3 mi.');
      return;
    }

    setLoading(true);
    setError(null);
    setCandidates([]);
    setSelectedId(null);

    try {
      let originPoint = startPoint;
      if (radiusMode) {
        originPoint = randomPointInRadius(startPoint[0], startPoint[1], radiusMeters);
      }

      const results = await generateCandidates(
        originPoint,
        distanceMeters,
        activity,
        preferences
      );

      if (results.length === 0) {
        setError('No routes found. Try adjusting your distance or preferences.');
      } else {
        setCandidates(results);
        setSelectedId(results[0].id);
      }
    } catch (e) {
      setError(e.message || 'Failed to generate routes. Check your API key and try again.');
    } finally {
      setLoading(false);
    }
  }

  return { generate };
}
