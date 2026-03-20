import { useState, useCallback } from 'react';
import { useRouteMapper } from '../context/RouteMapperContext.jsx';

export function useMapInteraction() {
  const { setStartPoint, radiusMode, setRadiusMeters } = useRouteMapper();
  const [isDraggingCircle, setIsDraggingCircle] = useState(false);
  const [circleAnchor, setCircleAnchor] = useState(null);

  const handleMapClick = useCallback(
    (e) => {
      const { lng, lat } = e.lngLat;
      setStartPoint([lng, lat]);
    },
    [setStartPoint]
  );

  return { handleMapClick, isDraggingCircle, circleAnchor, setCircleAnchor, setIsDraggingCircle };
}
