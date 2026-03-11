import { LatLngExpression } from 'leaflet';
import { Feature, LineString } from 'geojson';

/**
 * Types of transportation routes that can be proposed
 */
export type RouteType = 'metro_line' | 'metro_connection' | 'road';

/**
 * Time periods for traffic analysis
 */
export type TimePeriod = 'morning_rush' | 'midday' | 'evening_rush' | 'night' | 'all_day';

/**
 * Represents a proposed transportation route
 */
export interface ProposedRoute {
  id: string;
  name: string;
  type: RouteType;
  coordinates: LatLngExpression[];
  color: string;
  lengthKm: number;
  createdAt: Date;
  estimatedStations?: number;
  estimatedCost?: number;
}

/**
 * Geographic zone with population and traffic data
 */
export interface TrafficZone {
  id: string;
  name: string;
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  populationDensity: number; // people per km²
  currentTrafficVolume: number; // vehicles per day
  averageCommuteTime: number; // minutes
  publicTransitShare: number; // percentage 0-100
}

/**
 * Historic traffic data for reference
 */
export interface HistoricTrafficData {
  projectName: string;
  projectType: RouteType;
  lengthKm: number;
  yearCompleted: number;
  trafficReductionPercent: number;
  affectedZones: string[];
  ridership?: number; // for metro/transit
  costBillion?: number;
}

/**
 * Result of traffic impact estimation
 */
export interface TrafficEstimation {
  routeId: string;
  overallReductionPercent: number;
  vehiclesRemovedDaily: number;
  co2ReductionTonsYearly: number;
  commuteTimeSavedMinutes: number;
  affectedPopulation: number;
  confidenceLevel: 'low' | 'medium' | 'high';
  breakdownByZone: ZoneImpact[];
  comparisonProjects: HistoricTrafficData[];
  estimatedRidership?: number;
  estimatedCostBillion?: number;
}

/**
 * Traffic impact for a specific zone
 */
export interface ZoneImpact {
  zoneId: string;
  zoneName: string;
  currentTraffic: number;
  estimatedReduction: number;
  newTraffic: number;
  percentChange: number;
}

/**
 * Map state for the application
 */
export interface MapState {
  center: LatLngExpression;
  zoom: number;
  selectedRoute: string | null;
  isDrawing: boolean;
  drawingType: RouteType | null;
}

/**
 * GeoJSON feature for route
 */
export type RouteFeature = Feature<LineString, {
  id: string;
  name: string;
  type: RouteType;
  color: string;
}>;

/**
 * Model parameters for traffic estimation
 */
export interface EstimationParameters {
  baseReductionRates: Record<RouteType, number>;
  populationDensityMultiplier: number;
  routeLengthOptimal: Record<RouteType, { min: number; max: number }>;
  timePeriodWeights: Record<TimePeriod, number>;
  transitShareBonus: number;
}

/**
 * Application settings
 */
export interface AppSettings {
  defaultMapCenter: LatLngExpression;
  defaultZoom: number;
  routeColors: Record<RouteType, string>;
  maxRoutesAllowed: number;
  enableHistoricComparison: boolean;
}

/**
 * Route style configuration
 */
export interface RouteStyle {
  color: string;
  weight: number;
  opacity: number;
  dashArray?: string;
}

export const ROUTE_STYLES: Record<RouteType, RouteStyle> = {
  metro_line: {
    color: '#e53e3e',
    weight: 5,
    opacity: 0.8,
    dashArray: undefined
  },
  metro_connection: {
    color: '#3182ce',
    weight: 4,
    opacity: 0.8,
    dashArray: '10, 5'
  },
  road: {
    color: '#38a169',
    weight: 4,
    opacity: 0.7,
    dashArray: undefined
  }
};

export const ROUTE_TYPE_LABELS: Record<RouteType, string> = {
  metro_line: 'Metro Line',
  metro_connection: 'Metro Connection',
  road: 'Road'
};

export const TIME_PERIOD_LABELS: Record<TimePeriod, string> = {
  morning_rush: 'Morning Rush (7-10 AM)',
  midday: 'Midday (10 AM - 4 PM)',
  evening_rush: 'Evening Rush (4-7 PM)',
  night: 'Night (7 PM - 7 AM)',
  all_day: 'All Day Average'
};
