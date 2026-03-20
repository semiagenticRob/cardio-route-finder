import { useState, useCallback } from 'react';
import { RouteMapperProvider } from './context/RouteMapperContext.jsx';
import { MapView } from './components/MapView/MapView.jsx';
import { Sidebar } from './components/Sidebar/Sidebar.jsx';
import { RouteCards } from './components/RouteCards/RouteCards.jsx';
import { ExportPanel } from './components/ExportPanel/ExportPanel.jsx';
import './App.css';

function AppInner() {
  const [exportCandidate, setExportCandidate] = useState(null);

  const handleAddressSelect = useCallback((item) => {
    window.dispatchEvent(new CustomEvent('route-mapper:flyto', { detail: item.center }));
  }, []);

  return (
    <div className="app-layout">
      <Sidebar onAddressSelect={handleAddressSelect} />
      <div className="map-wrapper">
        <MapView />
        <RouteCards onExport={(candidate) => setExportCandidate(candidate)} />
      </div>
      {exportCandidate && (
        <ExportPanel candidate={exportCandidate} onClose={() => setExportCandidate(null)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <RouteMapperProvider>
      <AppInner />
    </RouteMapperProvider>
  );
}
