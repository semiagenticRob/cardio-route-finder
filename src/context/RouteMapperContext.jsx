import { createContext, useContext, useState } from 'react';

const RouteMapperContext = createContext(null);

export function RouteMapperProvider({ children }) {
  const [startPoint, setStartPoint] = useState(null); // [lng, lat]
  const [startLabel, setStartLabel] = useState('');
  const [distance, setDistance] = useState(5);
  const [unit, setUnit] = useState('mi');
  const [activity, setActivity] = useState('running');
  const [preferences, setPreferences] = useState({
    shade: false,
    traffic: false,
    fewerTurns: false,
    fewerStoplights: false,
    trail: false,
    mountainous: false,
  });
  const [radiusMode, setRadiusMode] = useState(false);
  const [radiusMeters, setRadiusMeters] = useState(500);
  const [candidates, setCandidates] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function togglePreference(key) {
    setPreferences((p) => ({ ...p, [key]: !p[key] }));
  }

  const value = {
    startPoint, setStartPoint,
    startLabel, setStartLabel,
    distance, setDistance,
    unit, setUnit,
    activity, setActivity,
    preferences, togglePreference,
    radiusMode, setRadiusMode,
    radiusMeters, setRadiusMeters,
    candidates, setCandidates,
    selectedId, setSelectedId,
    loading, setLoading,
    error, setError,
  };

  return <RouteMapperContext.Provider value={value}>{children}</RouteMapperContext.Provider>;
}

export function useRouteMapper() {
  const ctx = useContext(RouteMapperContext);
  if (!ctx) throw new Error('useRouteMapper must be used within RouteMapperProvider');
  return ctx;
}
