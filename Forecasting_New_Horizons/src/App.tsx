import React, { useCallback, useState, useEffect } from 'react';
import { LatLng } from 'leaflet';
import { v4 as uuidv4 } from 'uuid';
import { MapContainer } from './components/Map';
import { Sidebar } from './components/Sidebar';
import { ProposedRoute, RouteType, ROUTE_STYLES, ROUTE_TYPE_LABELS } from './types';
import { useTrafficEstimation, useRoutes } from './hooks/useTrafficEstimation';
import { calculateRouteLength } from './models/trafficModel';
import './styles/index.css';

/**
 * Main Application Component
 *
 * Forecasting New Horizons - Traffic Impact Estimator
 *
 * This application allows users to:
 * 1. View a neighborhood on an interactive map
 * 2. Draw proposed transportation routes (metro lines, connections, roads)
 * 3. See estimated traffic reduction based on historic data
 */
const App: React.FC = () => {
  // Route management
  const {
    routes,
    addRoute,
    updateRoute,
    removeRoute,
    clearRoutes
  } = useRoutes();

  // Traffic estimation
  const {
    estimations,
    isCalculating,
    selectedRouteId,
    selectedEstimation,
    combinedEstimation,
    setSelectedRouteId,
    calculateForRoute,
    removeEstimation,
    clearAll: clearEstimations
  } = useTrafficEstimation();

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingType, setDrawingType] = useState<RouteType | null>(null);

  // Start drawing mode
  const handleStartDrawing = useCallback((type: RouteType) => {
    setIsDrawing(true);
    setDrawingType(type);
  }, []);

  // Cancel drawing mode
  const handleCancelDrawing = useCallback(() => {
    setIsDrawing(false);
    setDrawingType(null);
  }, []);

  // Handle route creation from map
  const handleRouteCreated = useCallback((coordinates: LatLng[], type: RouteType) => {
    const lengthKm = calculateRouteLength(coordinates);

    // Estimate number of stations for transit routes
    const estimatedStations = type !== 'road'
      ? Math.max(2, Math.round(lengthKm / (type === 'metro_line' ? 1.5 : 1.0)))
      : undefined;

    const newRoute: ProposedRoute = {
      id: uuidv4(),
      name: `${ROUTE_TYPE_LABELS[type]} ${routes.length + 1}`,
      type,
      coordinates,
      color: ROUTE_STYLES[type].color,
      lengthKm,
      createdAt: new Date(),
      estimatedStations
    };

    addRoute(newRoute);
    calculateForRoute(newRoute);
    setSelectedRouteId(newRoute.id);

    // Exit drawing mode
    setIsDrawing(false);
    setDrawingType(null);
  }, [routes.length, addRoute, calculateForRoute, setSelectedRouteId]);

  // Handle route selection
  const handleRouteSelect = useCallback((routeId: string) => {
    setSelectedRouteId(routeId);
  }, [setSelectedRouteId]);

  // Handle route deletion
  const handleDeleteRoute = useCallback((routeId: string) => {
    removeRoute(routeId);
    removeEstimation(routeId);

    if (selectedRouteId === routeId) {
      setSelectedRouteId(null);
    }
  }, [removeRoute, removeEstimation, selectedRouteId, setSelectedRouteId]);

  // Handle route update
  const handleUpdateRoute = useCallback((routeId: string, updates: Partial<ProposedRoute>) => {
    updateRoute(routeId, updates);

    // Recalculate if significant changes
    const route = routes.find(r => r.id === routeId);
    if (route) {
      calculateForRoute({ ...route, ...updates });
    }
  }, [updateRoute, routes, calculateForRoute]);

  // Clear all routes and estimations
  const handleClearAll = useCallback(() => {
    clearRoutes();
    clearEstimations();
  }, [clearRoutes, clearEstimations]);

  // Auto-select first route if none selected
  useEffect(() => {
    if (routes.length > 0 && !selectedRouteId) {
      setSelectedRouteId(routes[0].id);
    }
  }, [routes, selectedRouteId, setSelectedRouteId]);

  return (
    <div className="app">
      <Sidebar
        routes={routes}
        selectedRouteId={selectedRouteId}
        estimation={selectedEstimation}
        combinedEstimation={combinedEstimation}
        isDrawing={isDrawing}
        drawingType={drawingType}
        isCalculating={isCalculating}
        onStartDrawing={handleStartDrawing}
        onCancelDrawing={handleCancelDrawing}
        onSelectRoute={handleRouteSelect}
        onDeleteRoute={handleDeleteRoute}
        onUpdateRoute={handleUpdateRoute}
        onClearAll={handleClearAll}
      />

      <MapContainer
        routes={routes}
        selectedRouteId={selectedRouteId}
        isDrawing={isDrawing}
        drawingType={drawingType}
        onRouteCreated={handleRouteCreated}
        onRouteSelect={handleRouteSelect}
      />
    </div>
  );
};

export default App;
