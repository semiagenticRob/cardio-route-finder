import { useRef, useCallback, useEffect } from 'react';
import Map from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';
import { StartMarker } from './StartMarker.jsx';
import { RadiusCircle } from './RadiusCircle.jsx';
import { RouteLayer } from './RouteLayer.jsx';
import { useMapInteraction } from '../../hooks/useMapInteraction.js';
import { useRouteMapper } from '../../context/RouteMapperContext.jsx';

export function MapView() {
  const mapRef = useRef(null);
  const { handleMapClick } = useMapInteraction();
  const { candidates } = useRouteMapper();

  useEffect(() => {
    function onFlyTo(e) {
      const [lng, lat] = e.detail;
      mapRef.current?.flyTo({ center: [lng, lat], zoom: 13 });
    }
    window.addEventListener('route-mapper:flyto', onFlyTo);
    return () => window.removeEventListener('route-mapper:flyto', onFlyTo);
  }, []);

  const onMapLoad = useCallback(() => {
    // Map is ready
  }, []);

  return (
    <div className="map-container">
      <Map
        ref={mapRef}
        mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
        mapStyle="mapbox://styles/mapbox/outdoors-v12"
        initialViewState={{ longitude: -98, latitude: 39, zoom: 4 }}
        style={{ width: '100%', height: '100%' }}
        onClick={handleMapClick}
        onLoad={onMapLoad}
        cursor="crosshair"
      >
        <RadiusCircle />
        <RouteLayer />
        <StartMarker />
      </Map>
      <div className="map-hint">
        Click the map to set start point
      </div>
    </div>
  );
}
