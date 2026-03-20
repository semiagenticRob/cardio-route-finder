import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { ROUTE_TYPES, ROUTE_TYPE_LABELS } from '../../constants/ors.js';

export function RouteTypeSelector() {
  const { routeTypes, toggleRouteType, setAllRouteTypes } = useRouteMapper();
  const allSelected = routeTypes.length === ROUTE_TYPES.length;

  function handleAll() {
    setAllRouteTypes(allSelected ? [] : [...ROUTE_TYPES]);
  }

  return (
    <div className="route-type-selector">
      <label className="input-label">Route type</label>
      <div className="checkbox-group">
        <label className="checkbox-item">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={handleAll}
          />
          <span>All</span>
        </label>
        {ROUTE_TYPES.map((type) => (
          <label key={type} className="checkbox-item">
            <input
              type="checkbox"
              checked={routeTypes.includes(type)}
              onChange={() => toggleRouteType(type)}
            />
            <span>{ROUTE_TYPE_LABELS[type]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
