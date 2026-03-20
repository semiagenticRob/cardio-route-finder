import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { TOLERANCE_OPTIONS } from '../../constants/ors.js';

export function DistanceInput() {
  const { distance, setDistance, unit, setUnit, tolerance, setTolerance } = useRouteMapper();

  return (
    <div className="distance-input">
      <label className="input-label">Distance</label>
      <div className="distance-row">
        <input
          type="number"
          className="number-input"
          min="0.5"
          max="200"
          step="0.5"
          value={distance}
          onChange={(e) => setDistance(parseFloat(e.target.value) || 0)}
        />
        <div className="unit-toggle">
          <button
            className={`unit-btn ${unit === 'mi' ? 'active' : ''}`}
            onClick={() => setUnit('mi')}
          >
            mi
          </button>
          <button
            className={`unit-btn ${unit === 'km' ? 'active' : ''}`}
            onClick={() => setUnit('km')}
          >
            km
          </button>
        </div>
      </div>

      <div className="tolerance-row">
        <span className="tolerance-label">Tolerance</span>
        <div className="tolerance-options">
          {TOLERANCE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              className={`tolerance-btn ${tolerance === opt.value ? 'active' : ''}`}
              onClick={() => setTolerance(opt.value)}
            >
              {opt.label} {unit}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
