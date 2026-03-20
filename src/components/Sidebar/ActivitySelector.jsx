import { useRouteMapper } from '../../context/RouteMapperContext.jsx';

export function ActivitySelector() {
  const { activity, setActivity } = useRouteMapper();

  return (
    <div className="activity-selector">
      <label className="input-label">Activity</label>
      <div className="pill-group">
        <button
          className={`pill ${activity === 'running' ? 'active' : ''}`}
          onClick={() => setActivity('running')}
        >
          🏃 Running
        </button>
        <button
          className={`pill ${activity === 'cycling' ? 'active' : ''}`}
          onClick={() => setActivity('cycling')}
        >
          🚴 Cycling
        </button>
      </div>
    </div>
  );
}
