import { useRouteMapper } from '../../context/RouteMapperContext.jsx';
import { useRouteGeneration } from '../../hooks/useRouteGeneration.js';

export function GenerateButton() {
  const { loading, error } = useRouteMapper();
  const { generate } = useRouteGeneration();

  return (
    <div className="generate-section">
      {error && <div className="error-message">{error}</div>}
      <button className="generate-btn" onClick={generate} disabled={loading}>
        {loading ? (
          <>
            <span className="spinner" />
            Generating routes...
          </>
        ) : (
          'Generate Routes'
        )}
      </button>
    </div>
  );
}
