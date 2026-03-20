import { Marker } from 'react-map-gl/mapbox';
import { useRouteMapper } from '../../context/RouteMapperContext.jsx';

export function StartMarker() {
  const { startPoint, setStartPoint } = useRouteMapper();
  if (!startPoint) return null;

  return (
    <Marker
      longitude={startPoint[0]}
      latitude={startPoint[1]}
      anchor="bottom"
      draggable
      onDragEnd={(e) => setStartPoint([e.lngLat.lng, e.lngLat.lat])}
    >
      <div className="start-marker" title="Start point (drag to move)">
        <svg width="28" height="36" viewBox="0 0 28 36" fill="none">
          <path
            d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 22 14 22S28 23.333 28 14C28 6.268 21.732 0 14 0z"
            fill="#e63946"
            stroke="#fff"
            strokeWidth="2"
          />
          <circle cx="14" cy="14" r="5" fill="#fff" />
        </svg>
      </div>
    </Marker>
  );
}
