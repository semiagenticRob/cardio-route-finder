import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { ROUTE_COLORS, ROUTE_TYPE_LABELS, PACE_MIN_PER_METER } from '../../constants/ors.js';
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
      className={`route-card ${isSelected ? 'selected' : ''} ${candidate.outsideTolerance ? 'out-of-tolerance' : ''}`}
      onClick={() => setSelectedId(candidate.id)}
      style={{ '--card-color': color }}
      aria-pressed={isSelected}
    >
      <div className="card-badge" style={{ background: color }}>
        {candidate.id}
      </div>
      <div className="card-stats">
        <div className="card-stat card-distance">
          {formatDistance(distanceMeters, unit)}
          {candidate.outsideTolerance && (
            <span className="tolerance-warning" title="Outside your distance tolerance">⚠</span>
          )}
        </div>
        <div className="card-stat card-type">{ROUTE_TYPE_LABELS[candidate.type]}</div>
        <div className="card-stat card-elev">{formatElevation(candidate.ascent, unit)}</div>
        <div className="card-stat card-turns">{candidate.turnCount} turn{candidate.turnCount !== 1 ? 's' : ''}</div>
        <div className="card-stat card-time">{formatTime(estimatedMinutes)}</div>
      </div>
    </button>
  );
}
