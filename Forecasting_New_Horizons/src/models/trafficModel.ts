import { LatLng } from 'leaflet';
import {
  ProposedRoute,
  TrafficEstimation,
  ZoneImpact,
  TrafficZone,
  RouteType,
  TimePeriod
} from '../types';
import {
  MODEL_PARAMETERS,
  SAMPLE_TRAFFIC_ZONES,
  getSimilarProjects,
  getHistoricAverageReduction
} from '../data/historicData';

/**
 * Calculate the length of a route in kilometers using Haversine formula
 */
export function calculateRouteLength(coordinates: LatLng[]): number {
  if (coordinates.length < 2) return 0;

  let totalDistance = 0;

  for (let i = 0; i < coordinates.length - 1; i++) {
    const lat1 = coordinates[i].lat * Math.PI / 180;
    const lat2 = coordinates[i + 1].lat * Math.PI / 180;
    const dLat = (coordinates[i + 1].lat - coordinates[i].lat) * Math.PI / 180;
    const dLon = (coordinates[i + 1].lng - coordinates[i].lng) * Math.PI / 180;

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Earth's radius in km
    const R = 6371;
    totalDistance += R * c;
  }

  return Math.round(totalDistance * 100) / 100;
}

/**
 * Find traffic zones that intersect with the route
 */
export function findAffectedZones(coordinates: LatLng[]): TrafficZone[] {
  return SAMPLE_TRAFFIC_ZONES.filter(zone => {
    return coordinates.some(coord => {
      return coord.lat >= zone.bounds.south &&
             coord.lat <= zone.bounds.north &&
             coord.lng >= zone.bounds.west &&
             coord.lng <= zone.bounds.east;
    });
  });
}

/**
 * Calculate route length efficiency factor
 * Routes that are too short or too long are less efficient
 */
function calculateLengthEfficiency(lengthKm: number, routeType: RouteType): number {
  const optimal = MODEL_PARAMETERS.routeLengthOptimal[routeType];

  if (lengthKm < optimal.min) {
    // Too short - reduced effectiveness
    return 0.5 + 0.5 * (lengthKm / optimal.min);
  } else if (lengthKm > optimal.max) {
    // Too long - diminishing returns
    return Math.max(0.6, 1 - 0.01 * (lengthKm - optimal.max));
  }

  return 1.0;
}

/**
 * Calculate population-based impact multiplier
 */
function calculatePopulationMultiplier(zones: TrafficZone[]): number {
  if (zones.length === 0) return 0.5;

  const avgDensity = zones.reduce((sum, z) => sum + z.populationDensity, 0) / zones.length;
  const multiplier = 1 + (avgDensity * MODEL_PARAMETERS.populationDensityMultiplier);

  return Math.min(2.0, multiplier); // Cap at 2x
}

/**
 * Calculate transit share bonus
 * Areas with existing high transit usage benefit more from new transit
 */
function calculateTransitShareBonus(zones: TrafficZone[], routeType: RouteType): number {
  if (zones.length === 0) return 0;
  if (routeType === 'road') return 0; // Roads don't benefit from transit share

  const avgTransitShare = zones.reduce((sum, z) => sum + z.publicTransitShare, 0) / zones.length;

  if (avgTransitShare > 50) {
    return MODEL_PARAMETERS.transitShareBonus * (avgTransitShare / 100);
  }

  return 0;
}

/**
 * Estimate number of stations based on route length and type
 */
function estimateStations(lengthKm: number, routeType: RouteType): number {
  if (routeType === 'road') return 0;

  // Average spacing: metro lines ~1.5km, connections ~1km
  const spacing = routeType === 'metro_line' ? 1.5 : 1.0;
  return Math.max(2, Math.round(lengthKm / spacing));
}

/**
 * Estimate project cost in billions USD
 */
function estimateCost(lengthKm: number, routeType: RouteType): number {
  // Cost per km in billions (rough estimates)
  const costPerKm: Record<RouteType, number> = {
    metro_line: 0.15,      // $150M per km
    metro_connection: 0.2, // $200M per km (often more complex)
    road: 0.08             // $80M per km
  };

  return Math.round(lengthKm * costPerKm[routeType] * 100) / 100;
}

/**
 * Estimate daily ridership for transit routes
 */
function estimateRidership(
  lengthKm: number,
  routeType: RouteType,
  zones: TrafficZone[]
): number | undefined {
  if (routeType === 'road') return undefined;

  const totalPopulation = zones.reduce(
    (sum, z) => sum + z.populationDensity * 10, // Approximate zone size
    0
  );

  // Base ridership estimate
  const baseRidership = totalPopulation * 0.05; // 5% of affected population
  const lengthFactor = Math.min(1.5, lengthKm / 10);

  return Math.round(baseRidership * lengthFactor);
}

/**
 * Calculate CO2 reduction estimate
 * Based on vehicles removed and average emissions
 */
function calculateCO2Reduction(vehiclesRemoved: number): number {
  // Average car emits ~4.6 metric tons CO2/year
  // Daily removal * 365 days * emission factor / 1000 for tons
  const avgDailyMiles = 25;
  const gramsPerMile = 404; // Average car

  return Math.round(
    vehiclesRemoved * avgDailyMiles * gramsPerMile * 365 / 1000000
  );
}

/**
 * Calculate time saved per commuter
 */
function calculateTimeSaved(
  routeType: RouteType,
  lengthKm: number,
  zones: TrafficZone[]
): number {
  if (zones.length === 0) return 0;

  const avgCommuteTime = zones.reduce((sum, z) => sum + z.averageCommuteTime, 0) / zones.length;

  // Base time savings
  const baseSavings: Record<RouteType, number> = {
    metro_line: 15,      // Metro saves most time
    metro_connection: 8, // Connections help transfers
    road: 10             // Roads can speed up car commutes
  };

  const lengthBonus = Math.min(1.5, lengthKm / 20);

  return Math.round(baseSavings[routeType] * lengthBonus);
}

/**
 * Determine confidence level based on data availability
 */
function determineConfidence(
  zones: TrafficZone[],
  lengthKm: number,
  routeType: RouteType
): 'low' | 'medium' | 'high' {
  const historicProjects = getSimilarProjects(routeType, lengthKm, 5);

  if (zones.length === 0 || historicProjects.length === 0) {
    return 'low';
  }

  if (zones.length >= 2 && historicProjects.length >= 2) {
    return 'high';
  }

  return 'medium';
}

/**
 * Calculate zone-by-zone impact
 */
function calculateZoneImpacts(
  zones: TrafficZone[],
  overallReduction: number
): ZoneImpact[] {
  return zones.map(zone => {
    // Zones with higher traffic volumes see more absolute reduction
    // but lower percentage (harder to reduce when already high)
    const zoneFactor = Math.min(1.2, 1 + (50 - zone.publicTransitShare) / 100);
    const percentChange = overallReduction * zoneFactor;
    const reduction = Math.round(zone.currentTrafficVolume * (percentChange / 100));

    return {
      zoneId: zone.id,
      zoneName: zone.name,
      currentTraffic: zone.currentTrafficVolume,
      estimatedReduction: reduction,
      newTraffic: zone.currentTrafficVolume - reduction,
      percentChange: Math.round(percentChange * 10) / 10
    };
  });
}

/**
 * Main traffic estimation function
 * Analyzes a proposed route and estimates its traffic impact
 */
export function estimateTrafficImpact(route: ProposedRoute): TrafficEstimation {
  const { type: routeType, coordinates, lengthKm, id } = route;

  // Find affected zones
  const affectedZones = findAffectedZones(coordinates as LatLng[]);

  // Get base reduction rate
  const baseReduction = MODEL_PARAMETERS.baseReductionRates[routeType];

  // Calculate modifiers
  const lengthEfficiency = calculateLengthEfficiency(lengthKm, routeType);
  const populationMultiplier = calculatePopulationMultiplier(affectedZones);
  const transitBonus = calculateTransitShareBonus(affectedZones, routeType);

  // Calculate overall reduction
  let overallReduction = baseReduction * lengthEfficiency * populationMultiplier;
  overallReduction += transitBonus * 100; // Convert bonus to percentage points

  // Compare with historic average and blend
  const historicAvg = getHistoricAverageReduction(routeType);
  if (historicAvg > 0) {
    overallReduction = (overallReduction + historicAvg) / 2;
  }

  // Cap at reasonable values
  overallReduction = Math.min(25, Math.max(1, overallReduction));
  overallReduction = Math.round(overallReduction * 10) / 10;

  // Calculate derived metrics
  const totalCurrentTraffic = affectedZones.reduce(
    (sum, z) => sum + z.currentTrafficVolume,
    0
  );
  const vehiclesRemoved = Math.round(totalCurrentTraffic * (overallReduction / 100));

  const affectedPopulation = affectedZones.reduce(
    (sum, z) => sum + z.populationDensity * 10, // Approximate
    0
  );

  // Build result
  return {
    routeId: id,
    overallReductionPercent: overallReduction,
    vehiclesRemovedDaily: vehiclesRemoved,
    co2ReductionTonsYearly: calculateCO2Reduction(vehiclesRemoved),
    commuteTimeSavedMinutes: calculateTimeSaved(routeType, lengthKm, affectedZones),
    affectedPopulation: Math.round(affectedPopulation),
    confidenceLevel: determineConfidence(affectedZones, lengthKm, routeType),
    breakdownByZone: calculateZoneImpacts(affectedZones, overallReduction),
    comparisonProjects: getSimilarProjects(routeType, lengthKm, 3),
    estimatedRidership: estimateRidership(lengthKm, routeType, affectedZones),
    estimatedCostBillion: estimateCost(lengthKm, routeType)
  };
}

/**
 * Batch estimate for multiple routes
 */
export function estimateMultipleRoutes(routes: ProposedRoute[]): Map<string, TrafficEstimation> {
  const results = new Map<string, TrafficEstimation>();

  routes.forEach(route => {
    results.set(route.id, estimateTrafficImpact(route));
  });

  return results;
}

/**
 * Calculate combined impact of multiple routes
 * Accounts for overlap and diminishing returns
 */
export function estimateCombinedImpact(routes: ProposedRoute[]): TrafficEstimation | null {
  if (routes.length === 0) return null;

  const individualEstimates = routes.map(r => estimateTrafficImpact(r));

  // Combine with diminishing returns
  let combinedReduction = 0;
  individualEstimates.forEach((est, idx) => {
    // Each additional route has 80% effectiveness (overlap factor)
    combinedReduction += est.overallReductionPercent * Math.pow(0.8, idx);
  });

  combinedReduction = Math.min(40, combinedReduction); // Cap at 40%

  // Aggregate other metrics
  const totalVehicles = individualEstimates.reduce(
    (sum, e) => sum + e.vehiclesRemovedDaily * 0.8,
    0
  );

  return {
    routeId: 'combined',
    overallReductionPercent: Math.round(combinedReduction * 10) / 10,
    vehiclesRemovedDaily: Math.round(totalVehicles),
    co2ReductionTonsYearly: calculateCO2Reduction(Math.round(totalVehicles)),
    commuteTimeSavedMinutes: Math.max(...individualEstimates.map(e => e.commuteTimeSavedMinutes)),
    affectedPopulation: individualEstimates.reduce((sum, e) => sum + e.affectedPopulation, 0),
    confidenceLevel: 'medium',
    breakdownByZone: individualEstimates.flatMap(e => e.breakdownByZone),
    comparisonProjects: individualEstimates.flatMap(e => e.comparisonProjects).slice(0, 5),
    estimatedCostBillion: individualEstimates.reduce((sum, e) => sum + (e.estimatedCostBillion || 0), 0)
  };
}
