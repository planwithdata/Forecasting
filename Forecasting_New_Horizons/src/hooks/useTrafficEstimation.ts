import { useState, useCallback, useMemo } from 'react';
import { ProposedRoute, TrafficEstimation } from '../types';
import {
  estimateTrafficImpact,
  estimateCombinedImpact
} from '../models/trafficModel';

/**
 * Custom hook for managing traffic estimation state and calculations
 */
export function useTrafficEstimation() {
  const [estimations, setEstimations] = useState<Map<string, TrafficEstimation>>(new Map());
  const [isCalculating, setIsCalculating] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  /**
   * Calculate traffic impact for a single route
   */
  const calculateForRoute = useCallback((route: ProposedRoute) => {
    setIsCalculating(true);

    // Simulate async calculation (in real app, might call an API)
    setTimeout(() => {
      const estimation = estimateTrafficImpact(route);
      setEstimations(prev => {
        const next = new Map(prev);
        next.set(route.id, estimation);
        return next;
      });
      setIsCalculating(false);
    }, 300);
  }, []);

  /**
   * Calculate for multiple routes at once
   */
  const calculateForRoutes = useCallback((routes: ProposedRoute[]) => {
    setIsCalculating(true);

    setTimeout(() => {
      const newEstimations = new Map<string, TrafficEstimation>();
      routes.forEach(route => {
        newEstimations.set(route.id, estimateTrafficImpact(route));
      });
      setEstimations(newEstimations);
      setIsCalculating(false);
    }, 500);
  }, []);

  /**
   * Remove estimation for a route
   */
  const removeEstimation = useCallback((routeId: string) => {
    setEstimations(prev => {
      const next = new Map(prev);
      next.delete(routeId);
      return next;
    });
  }, []);

  /**
   * Clear all estimations
   */
  const clearAll = useCallback(() => {
    setEstimations(new Map());
    setSelectedRouteId(null);
  }, []);

  /**
   * Get estimation for selected route
   */
  const selectedEstimation = useMemo(() => {
    if (!selectedRouteId) return null;
    return estimations.get(selectedRouteId) || null;
  }, [selectedRouteId, estimations]);

  /**
   * Get combined estimation for all routes
   */
  const combinedEstimation = useMemo(() => {
    const routes = Array.from(estimations.values());
    if (routes.length < 2) return null;

    // We need the routes, not estimations, for combined calculation
    // This is a simplified version
    return {
      totalReduction: routes.reduce((sum, e) => sum + e.overallReductionPercent * 0.8, 0),
      totalVehicles: routes.reduce((sum, e) => sum + e.vehiclesRemovedDaily * 0.8, 0),
      totalCost: routes.reduce((sum, e) => sum + (e.estimatedCostBillion || 0), 0),
      totalCO2: routes.reduce((sum, e) => sum + e.co2ReductionTonsYearly * 0.8, 0)
    };
  }, [estimations]);

  return {
    estimations,
    isCalculating,
    selectedRouteId,
    selectedEstimation,
    combinedEstimation,
    setSelectedRouteId,
    calculateForRoute,
    calculateForRoutes,
    removeEstimation,
    clearAll
  };
}

/**
 * Hook for managing route state
 */
export function useRoutes() {
  const [routes, setRoutes] = useState<ProposedRoute[]>([]);

  const addRoute = useCallback((route: ProposedRoute) => {
    setRoutes(prev => [...prev, route]);
  }, []);

  const updateRoute = useCallback((id: string, updates: Partial<ProposedRoute>) => {
    setRoutes(prev =>
      prev.map(route =>
        route.id === id ? { ...route, ...updates } : route
      )
    );
  }, []);

  const removeRoute = useCallback((id: string) => {
    setRoutes(prev => prev.filter(route => route.id !== id));
  }, []);

  const clearRoutes = useCallback(() => {
    setRoutes([]);
  }, []);

  const getRoute = useCallback((id: string) => {
    return routes.find(route => route.id === id);
  }, [routes]);

  return {
    routes,
    addRoute,
    updateRoute,
    removeRoute,
    clearRoutes,
    getRoute
  };
}
