import { downloadGpx } from '../../services/gpx.js';
import { ShareLink } from './ShareLink.jsx';

export function ExportPanel({ candidate, onClose }) {
  if (!candidate) return null;

  function handleGpxDownload() {
    downloadGpx(candidate.feature, `Route-${candidate.id}`);
  }

  return (
    <div className="export-overlay" onClick={onClose}>
      <div className="export-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Export Route {candidate.id}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="modal-body">
          <button className="export-option primary" onClick={handleGpxDownload}>
            <span className="export-icon">📥</span>
            <div>
              <div className="export-option-title">Download GPX</div>
              <div className="export-option-sub">Works with Garmin, Wahoo, komoot, and more</div>
            </div>
          </button>

          <div className="share-section">
            <div className="export-option-title">Share this route</div>
            <div className="export-option-sub">Regenerates the same route options from your inputs</div>
            <ShareLink />
          </div>

          <div className="coming-soon-section">
            <div className="coming-soon-label">Coming soon</div>
            <button className="export-option disabled" disabled>
              <span className="export-icon">🟠</span>
              <div>
                <div className="export-option-title">Send to Strava</div>
              </div>
            </button>
            <button className="export-option disabled" disabled>
              <span className="export-icon">🟣</span>
              <div>
                <div className="export-option-title">Send to Garmin Connect</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
