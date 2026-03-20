import { Source, Layer } from 'react-map-gl/mapbox';
import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { circlePolygon } from '../../utils/geo.js';

export function RadiusCircle() {
  const { startPoint, radiusMode, radiusMeters } = useRouteMapper();

  if (!radiusMode || !startPoint) return null;

  const geojson = circlePolygon(startPoint[0], startPoint[1], radiusMeters);

  return (
    <Source id="radius-circle" type="geojson" data={geojson}>
      <Layer
        id="radius-fill"
        type="fill"
        paint={{ 'fill-color': '#e63946', 'fill-opacity': 0.08 }}
      />
      <Layer
        id="radius-outline"
        type="line"
        paint={{ 'line-color': '#e63946', 'line-width': 2, 'line-dasharray': [4, 2] }}
      />
    </Source>
  );
}
