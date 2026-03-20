import { useRouteMapper } from '../context/RouteMapperContext.jsx';
import { fetchLoop, fetchOutAndBack, fetchLollipop } from '../services/ors.js';
import { randomPointInRadius, milesToMeters, kmToMeters, countTurns } from '../utils/geo.js';
import { SEEDS, distributeTypes } from '../constants/ors.js';

// Process promises in batches to avoid ORS rate limiting
async function batchedSettled(tasks, batchSize = 2) {
  const results = [];
  for (let i = 0; i < tasks.length; i += batchSize) {
    const batch = tasks.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(batch.map((fn) => fn()));
    results.push(...batchResults);
  }
  return results;
}

export function useRouteGeneration() {
  const {
    startPoint,
    distance,
    unit,
    tolerance,
    activity,
    preferences,
    routeTypes,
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
    if (routeTypes.length === 0) {
      setError('Select at least one route type.');
      return;
    }

    const targetMeters = unit === 'mi' ? milesToMeters(distance) : kmToMeters(distance);
    const toleranceMeters = unit === 'mi' ? milesToMeters(tolerance) : kmToMeters(tolerance);

    if (targetMeters < 500) {
      setError('Distance must be at least 0.5 km / 0.3 mi.');
      return;
    }

    setLoading(true);
    setError(null);
    setCandidates([]);
    setSelectedId(null);

    try {
      const origin = radiusMode
        ? randomPointInRadius(startPoint[0], startPoint[1], radiusMeters)
        : startPoint;

      const slots = distributeTypes(routeTypes);

      // Build task functions (deferred so we can batch them)
      const tasks = slots.map((type, i) => {
        const seed = SEEDS[i];
        return () => {
          if (type === 'loop') return fetchLoop(origin, targetMeters, activity, preferences, seed);
          if (type === 'outAndBack') return fetchOutAndBack(origin, targetMeters, activity, preferences);
          if (type === 'lollipop') return fetchLollipop(origin, targetMeters, activity, preferences, seed);
          return Promise.reject(new Error(`Unknown type: ${type}`));
        };
      });

      // Process in batches of 2 to stay within ORS free tier concurrency
      const results = await batchedSettled(tasks, 2);

      const candidates = [];
      const errors = [];

      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        if (r.status !== 'fulfilled') {
          errors.push(`${slots[i]}: ${r.reason?.message || 'unknown error'}`);
          continue;
        }

        const feature = r.value;
        const coords = feature.geometry.coordinates;
        const actualDistance = feature.properties.summary?.distance ?? 0;
        const outsideTolerance = Math.abs(actualDistance - targetMeters) > toleranceMeters;
        const turnCount = countTurns(coords);

        candidates.push({
          id: '',
          type: slots[i],
          feature,
          summary: feature.properties.summary || {},
          ascent: feature.properties.ascent ?? 0,
          descent: feature.properties.descent ?? 0,
          outsideTolerance,
          turnCount,
        });
      }

      // Sort by fewest turns first, then closest to target distance
      candidates.sort((a, b) => {
        if (a.turnCount !== b.turnCount) return a.turnCount - b.turnCount;
        const aDev = Math.abs((a.summary.distance ?? 0) - targetMeters);
        const bDev = Math.abs((b.summary.distance ?? 0) - targetMeters);
        return aDev - bDev;
      });

      // Assign IDs after sorting so A = fewest turns
      for (let i = 0; i < candidates.length; i++) {
        candidates[i].id = String.fromCharCode(65 + i);
      }

      if (candidates.length === 0) {
        const detail = errors.length > 0 ? '\n' + errors.join('\n') : '';
        setError('No routes found. ' + detail);
      } else {
        setCandidates(candidates);
        setSelectedId(candidates[0].id);
        if (errors.length > 0) {
          console.warn('Some route candidates failed:', errors);
        }
      }
    } catch (e) {
      setError(e.message || 'Failed to generate routes.');
    } finally {
      setLoading(false);
    }
  }

  return { generate };
}
