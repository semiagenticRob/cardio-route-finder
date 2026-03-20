import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { AddressSearch } from './AddressSearch.jsx';
import { DistanceInput } from './DistanceInput.jsx';
import { ActivitySelector } from './ActivitySelector.jsx';
import { RouteTypeSelector } from './RouteTypeSelector.jsx';
import { PreferenceToggles } from './PreferenceToggles.jsx';
import { GenerateButton } from './GenerateButton.jsx';

export function Sidebar({ onAddressSelect }) {
  const { radiusMode, setRadiusMode, radiusMeters, setRadiusMeters } = useRouteMapper();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="app-title">Cardio Route Finder</h1>
        <p className="app-subtitle">Plan your perfect route</p>
      </div>

      <div className="sidebar-content">
        <AddressSearch onSelect={onAddressSelect} />

        <div className="mode-toggle">
          <label className="input-label">Start mode</label>
          <div className="pill-group">
            <button
              className={`pill ${!radiusMode ? 'active' : ''}`}
              onClick={() => setRadiusMode(false)}
            >
              Point
            </button>
            <button
              className={`pill ${radiusMode ? 'active' : ''}`}
              onClick={() => setRadiusMode(true)}
            >
              Radius area
            </button>
          </div>
          {radiusMode && (
            <div className="radius-control">
              <input
                type="range"
                min={100}
                max={2000}
                step={100}
                value={radiusMeters}
                onChange={(e) => setRadiusMeters(Number(e.target.value))}
              />
              <span className="radius-label">{radiusMeters}m radius</span>
            </div>
          )}
        </div>

        <DistanceInput />
        <RouteTypeSelector />
        <ActivitySelector />
        <PreferenceToggles />
        <GenerateButton />
      </div>
    </aside>
  );
}
