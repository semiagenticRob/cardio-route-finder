import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { ROUTE_COLORS } from '../../constants/ors.js';
import { PACE_MIN_PER_METER } from '../../constants/ors.js';
import { formatDistance, formatElevation, formatTime } from '../../utils/geo.js';

export function RouteCard({ candidate, index }) {
  const { selectedId, setSelectedId, unit, activity } = useRouteMapper();
  const isSelected = candidate.id === selectedId;
  const color = ROUTE_COLORS[index % ROUTE_COLORS.length];
  const distanceMeters = candidate.summary?.distance ?? 0;
  const pace = PACE_MIN_PER_METER[activity] ?? PACE_MIN_PER_METER.running;
  const estimatedMinutes = distanceMeters * pace;

  return (
    <button
      className={`route-card ${isSelected ? 'selected' : ''}`}
      onClick={() => setSelectedId(candidate.id)}
      style={{ '--card-color': color }}
      aria-pressed={isSelected}
    >
      <div className="card-badge" style={{ background: color }}>
        {candidate.id}
      </div>
      <div className="card-stats">
        <div className="card-stat card-distance">{formatDistance(distanceMeters, unit)}</div>
        <div className="card-stat card-elev">{formatElevation(candidate.ascent, unit)}</div>
        <div className="card-stat card-time">{formatTime(estimatedMinutes)}</div>
      </div>
    </button>
  );
}
