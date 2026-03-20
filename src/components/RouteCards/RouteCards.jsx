import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { RouteCard } from './RouteCard.jsx';

export function RouteCards({ onExport }) {
  const { candidates, selectedId, loading } = useRouteMapper();

  if (loading) {
    return (
      <div className="route-cards-tray">
        <div className="cards-loading">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-skeleton" />
          ))}
        </div>
      </div>
    );
  }

  if (candidates.length === 0) return null;

  const selected = candidates.find((c) => c.id === selectedId);

  return (
    <div className="route-cards-tray">
      <div className="cards-scroll">
        {candidates.map((candidate, i) => (
          <RouteCard key={candidate.id} candidate={candidate} index={i} />
        ))}
      </div>
      {selected && (
        <button className="export-btn" onClick={() => onExport?.(selected)}>
          Export GPX
        </button>
      )}
    </div>
  );
}
