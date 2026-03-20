import { useEffect, useCallback } from 'react';
import { encodeState, decodeState } from '../utils/encode.js';
import { useRouteMapper } from '../context/RouteMapperContext.jsx';
import { useRouteGeneration } from './useRouteGeneration.js';

export function useShareLink() {
  const {
    startPoint, setStartPoint,
    startLabel, setStartLabel,
    distance, setDistance,
    unit, setUnit,
    activity, setActivity,
    preferences,
    selectedId,
  } = useRouteMapper();

  const { generate } = useRouteGeneration();

  // On mount: check if there's a hash to restore
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;

    const state = decodeState(hash);
    if (!state) return;

    if (state.startPoint) setStartPoint(state.startPoint);
    if (state.startLabel) setStartLabel(state.startLabel);
    if (state.distance) setDistance(state.distance);
    if (state.unit) setUnit(state.unit);
    if (state.activity) setActivity(state.activity);
    // preferences would need togglePreference calls — handled by App hydration
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const getShareUrl = useCallback(() => {
    const state = {
      startPoint,
      startLabel,
      distance,
      unit,
      activity,
      preferences,
      selectedId,
    };
    const hash = encodeState(state);
    return `${window.location.origin}${window.location.pathname}#${hash}`;
  }, [startPoint, startLabel, distance, unit, activity, preferences, selectedId]);

  const copyShareLink = useCallback(async () => {
    const url = getShareUrl();
    await navigator.clipboard.writeText(url);
    return url;
  }, [getShareUrl]);

  return { getShareUrl, copyShareLink };
}
