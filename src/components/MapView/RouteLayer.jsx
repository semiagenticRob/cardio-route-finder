import { Source, Layer } from 'react-map-gl/mapbox';
import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { ROUTE_COLORS } from '../../constants/ors.js';

export function RouteLayer() {
  const { candidates, selectedId } = useRouteMapper();

  if (candidates.length === 0) return null;

  return candidates.map((candidate, i) => {
    const color = ROUTE_COLORS[i % ROUTE_COLORS.length];
    const isSelected = candidate.id === selectedId;
    const opacity = selectedId ? (isSelected ? 1 : 0.35) : 1;
    const width = isSelected ? 5 : 3;

    return (
      <Source
        key={candidate.id}
        id={`route-${candidate.id}`}
        type="geojson"
        data={candidate.feature}
      >
        <Layer
          id={`route-line-${candidate.id}`}
          type="line"
          layout={{ 'line-cap': 'round', 'line-join': 'round' }}
          paint={{
            'line-color': color,
            'line-width': width,
            'line-opacity': opacity,
          }}
        />
      </Source>
    );
  });
}
