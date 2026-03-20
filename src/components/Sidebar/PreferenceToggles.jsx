import { useRouteMapper } from '../../context/RouteMapperContext.jsx';

const PREFS = [
  { key: 'shade', label: 'Shade & greenery', icon: '🌿' },
  { key: 'traffic', label: 'Avoid traffic', icon: '🚗' },
  { key: 'fewerTurns', label: 'Fewer turns', icon: '↗️' },
  { key: 'fewerStoplights', label: 'Fewer stoplights', icon: '🚦' },
  { key: 'trail', label: 'Trail surface', icon: '🥾' },
  { key: 'mountainous', label: 'Mountainous terrain', icon: '⛰️' },
];

export function PreferenceToggles() {
  const { preferences, togglePreference } = useRouteMapper();

  return (
    <div className="preference-toggles">
      <label className="input-label">Preferences</label>
      <div className="pref-grid">
        {PREFS.map(({ key, label, icon }) => (
          <button
            key={key}
            className={`pref-toggle ${preferences[key] ? 'active' : ''}`}
            onClick={() => togglePreference(key)}
            aria-pressed={preferences[key]}
          >
            <span className="pref-icon">{icon}</span>
            <span className="pref-label">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
