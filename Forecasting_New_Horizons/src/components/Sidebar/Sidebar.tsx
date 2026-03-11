import React, { useState } from 'react';
import { ProposedRoute, RouteType, TrafficEstimation, ROUTE_TYPE_LABELS } from '../../types';
import RouteList from './RouteList';
import TrafficResults from './TrafficResults';
import RouteForm from './RouteForm';

interface SidebarProps {
  routes: ProposedRoute[];
  selectedRouteId: string | null;
  estimation: TrafficEstimation | null;
  combinedEstimation: {
    totalReduction: number;
    totalVehicles: number;
    totalCost: number;
    totalCO2: number;
  } | null;
  isDrawing: boolean;
  drawingType: RouteType | null;
  isCalculating: boolean;
  onStartDrawing: (type: RouteType) => void;
  onCancelDrawing: () => void;
  onSelectRoute: (routeId: string) => void;
  onDeleteRoute: (routeId: string) => void;
  onUpdateRoute: (routeId: string, updates: Partial<ProposedRoute>) => void;
  onClearAll: () => void;
}

type Tab = 'draw' | 'routes' | 'results';

const Sidebar: React.FC<SidebarProps> = ({
  routes,
  selectedRouteId,
  estimation,
  combinedEstimation,
  isDrawing,
  drawingType,
  isCalculating,
  onStartDrawing,
  onCancelDrawing,
  onSelectRoute,
  onDeleteRoute,
  onUpdateRoute,
  onClearAll
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('draw');

  const selectedRoute = routes.find(r => r.id === selectedRouteId);

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1 className="app-title">
          <span className="title-icon">🗺️</span>
          Forecasting New Horizons
        </h1>
        <p className="app-subtitle">Traffic Impact Estimator</p>
      </div>

      <div className="sidebar-tabs">
        <button
          className={`tab-button ${activeTab === 'draw' ? 'active' : ''}`}
          onClick={() => setActiveTab('draw')}
        >
          Draw Routes
        </button>
        <button
          className={`tab-button ${activeTab === 'routes' ? 'active' : ''}`}
          onClick={() => setActiveTab('routes')}
        >
          Routes ({routes.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'results' ? 'active' : ''}`}
          onClick={() => setActiveTab('results')}
        >
          Results
        </button>
      </div>

      <div className="sidebar-content">
        {activeTab === 'draw' && (
          <div className="draw-panel">
            <h3>Create New Route</h3>
            <p className="help-text">
              Select a route type and draw on the map to propose new transportation infrastructure.
            </p>

            <div className="route-type-buttons">
              {(Object.keys(ROUTE_TYPE_LABELS) as RouteType[]).map(type => (
                <button
                  key={type}
                  className={`route-type-button ${drawingType === type ? 'active' : ''} ${type}`}
                  onClick={() => onStartDrawing(type)}
                  disabled={isDrawing && drawingType !== type}
                >
                  <span className="route-type-icon">
                    {type === 'metro_line' ? '🚇' : type === 'metro_connection' ? '🔗' : '🛣️'}
                  </span>
                  <span className="route-type-label">{ROUTE_TYPE_LABELS[type]}</span>
                </button>
              ))}
            </div>

            {isDrawing && (
              <div className="drawing-controls">
                <p className="drawing-status">
                  <span className="status-indicator"></span>
                  Drawing {ROUTE_TYPE_LABELS[drawingType!]}
                </p>
                <button className="cancel-button" onClick={onCancelDrawing}>
                  Cancel Drawing
                </button>
              </div>
            )}

            <div className="instructions">
              <h4>How to use:</h4>
              <ol>
                <li>Select a route type above</li>
                <li>Click on the map to start drawing</li>
                <li>Click additional points to extend the route</li>
                <li>Double-click to finish the route</li>
                <li>View traffic impact in the Results tab</li>
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'routes' && (
          <div className="routes-panel">
            <div className="routes-header">
              <h3>Proposed Routes</h3>
              {routes.length > 0 && (
                <button className="clear-all-button" onClick={onClearAll}>
                  Clear All
                </button>
              )}
            </div>

            {routes.length === 0 ? (
              <div className="empty-state">
                <p>No routes drawn yet.</p>
                <p>Go to "Draw Routes" tab to start proposing new infrastructure.</p>
              </div>
            ) : (
              <RouteList
                routes={routes}
                selectedRouteId={selectedRouteId}
                onSelect={onSelectRoute}
                onDelete={onDeleteRoute}
              />
            )}

            {selectedRoute && (
              <RouteForm
                route={selectedRoute}
                onUpdate={(updates) => onUpdateRoute(selectedRoute.id, updates)}
              />
            )}
          </div>
        )}

        {activeTab === 'results' && (
          <div className="results-panel">
            <TrafficResults
              estimation={estimation}
              combinedEstimation={combinedEstimation}
              selectedRoute={selectedRoute}
              isCalculating={isCalculating}
              routeCount={routes.length}
            />
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <p className="disclaimer">
          * Estimates based on historic transit projects. Actual results may vary.
        </p>
      </div>
    </div>
  );
};

export default Sidebar;
