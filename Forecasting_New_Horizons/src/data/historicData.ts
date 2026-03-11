import { HistoricTrafficData, TrafficZone, EstimationParameters, AppSettings } from '../types';

/**
 * Historic traffic reduction data from real-world transit projects
 * Used as reference points for traffic impact estimation
 */
export const HISTORIC_PROJECTS: HistoricTrafficData[] = [
  {
    projectName: 'Delhi Metro Blue Line',
    projectType: 'metro_line',
    lengthKm: 49.9,
    yearCompleted: 2010,
    trafficReductionPercent: 12.5,
    affectedZones: ['Central Delhi', 'East Delhi', 'Noida'],
    ridership: 800000,
    costBillion: 2.3
  },
  {
    projectName: 'London Crossrail (Elizabeth Line)',
    projectType: 'metro_line',
    lengthKm: 118,
    yearCompleted: 2022,
    trafficReductionPercent: 8.2,
    affectedZones: ['Central London', 'West London', 'East London'],
    ridership: 500000,
    costBillion: 18.9
  },
  {
    projectName: 'Singapore Circle Line',
    projectType: 'metro_line',
    lengthKm: 35.5,
    yearCompleted: 2012,
    trafficReductionPercent: 15.3,
    affectedZones: ['Central Singapore', 'Harbourfront', 'Bishan'],
    ridership: 550000,
    costBillion: 6.7
  },
  {
    projectName: 'Los Angeles Metro Expo Line',
    projectType: 'metro_line',
    lengthKm: 24.5,
    yearCompleted: 2016,
    trafficReductionPercent: 6.8,
    affectedZones: ['Downtown LA', 'Culver City', 'Santa Monica'],
    ridership: 60000,
    costBillion: 2.4
  },
  {
    projectName: 'Tokyo Fukutoshin Line Connection',
    projectType: 'metro_connection',
    lengthKm: 8.9,
    yearCompleted: 2008,
    trafficReductionPercent: 4.2,
    affectedZones: ['Shibuya', 'Shinjuku', 'Ikebukuro'],
    ridership: 400000,
    costBillion: 3.1
  },
  {
    projectName: 'Paris Metro Line 14 Extension',
    projectType: 'metro_connection',
    lengthKm: 5.8,
    yearCompleted: 2020,
    trafficReductionPercent: 3.5,
    affectedZones: ['Saint-Denis', 'Mairie de Saint-Ouen'],
    ridership: 300000,
    costBillion: 1.4
  },
  {
    projectName: 'Seoul Bundang Line Extension',
    projectType: 'metro_connection',
    lengthKm: 12.7,
    yearCompleted: 2012,
    trafficReductionPercent: 7.1,
    affectedZones: ['Gangnam', 'Bundang', 'Jukjeon'],
    ridership: 350000,
    costBillion: 2.8
  },
  {
    projectName: 'Mumbai Coastal Road Phase 1',
    projectType: 'road',
    lengthKm: 10.6,
    yearCompleted: 2024,
    trafficReductionPercent: 18.5,
    affectedZones: ['Marine Drive', 'Worli', 'Bandra'],
    costBillion: 1.8
  },
  {
    projectName: 'Boston Big Dig (Central Artery)',
    projectType: 'road',
    lengthKm: 5.6,
    yearCompleted: 2007,
    trafficReductionPercent: 22.0,
    affectedZones: ['Downtown Boston', 'North End', 'Seaport'],
    costBillion: 14.8
  },
  {
    projectName: 'Seoul Cheonggyecheon Restoration',
    projectType: 'road',
    lengthKm: 5.8,
    yearCompleted: 2005,
    trafficReductionPercent: -9.0, // Traffic increased but improved quality
    affectedZones: ['Central Seoul'],
    costBillion: 0.9
  },
  {
    projectName: 'Madrid M-30 Tunnel',
    projectType: 'road',
    lengthKm: 6.0,
    yearCompleted: 2007,
    trafficReductionPercent: 25.0,
    affectedZones: ['Central Madrid', 'River Manzanares'],
    costBillion: 4.2
  },
  {
    projectName: 'Hong Kong MTR Island Line Extension',
    projectType: 'metro_connection',
    lengthKm: 3.0,
    yearCompleted: 2014,
    trafficReductionPercent: 5.8,
    affectedZones: ['Kennedy Town', 'Western District'],
    ridership: 80000,
    costBillion: 1.5
  }
];

/**
 * Sample traffic zones for demonstration
 * In production, this would come from real census/traffic data
 */
export const SAMPLE_TRAFFIC_ZONES: TrafficZone[] = [
  {
    id: 'zone-central',
    name: 'Central Business District',
    bounds: { north: 40.758, south: 40.748, east: -73.975, west: -73.995 },
    populationDensity: 27000,
    currentTrafficVolume: 450000,
    averageCommuteTime: 42,
    publicTransitShare: 65
  },
  {
    id: 'zone-midtown',
    name: 'Midtown',
    bounds: { north: 40.768, south: 40.758, east: -73.970, west: -73.990 },
    populationDensity: 22000,
    currentTrafficVolume: 380000,
    averageCommuteTime: 38,
    publicTransitShare: 58
  },
  {
    id: 'zone-downtown',
    name: 'Downtown',
    bounds: { north: 40.718, south: 40.698, east: -74.000, west: -74.020 },
    populationDensity: 25000,
    currentTrafficVolume: 320000,
    averageCommuteTime: 35,
    publicTransitShare: 62
  },
  {
    id: 'zone-uptown',
    name: 'Uptown',
    bounds: { north: 40.808, south: 40.778, east: -73.940, west: -73.970 },
    populationDensity: 18000,
    currentTrafficVolume: 220000,
    averageCommuteTime: 45,
    publicTransitShare: 52
  },
  {
    id: 'zone-suburban-east',
    name: 'Eastern Suburbs',
    bounds: { north: 40.760, south: 40.720, east: -73.880, west: -73.920 },
    populationDensity: 12000,
    currentTrafficVolume: 180000,
    averageCommuteTime: 55,
    publicTransitShare: 35
  },
  {
    id: 'zone-suburban-west',
    name: 'Western Suburbs',
    bounds: { north: 40.780, south: 40.740, east: -74.050, west: -74.100 },
    populationDensity: 8000,
    currentTrafficVolume: 150000,
    averageCommuteTime: 48,
    publicTransitShare: 28
  },
  {
    id: 'zone-industrial',
    name: 'Industrial District',
    bounds: { north: 40.700, south: 40.670, east: -73.960, west: -74.000 },
    populationDensity: 5000,
    currentTrafficVolume: 120000,
    averageCommuteTime: 40,
    publicTransitShare: 20
  },
  {
    id: 'zone-residential-north',
    name: 'Northern Residential',
    bounds: { north: 40.850, south: 40.820, east: -73.900, west: -73.950 },
    populationDensity: 15000,
    currentTrafficVolume: 160000,
    averageCommuteTime: 52,
    publicTransitShare: 42
  }
];

/**
 * Model parameters calibrated from historic data
 */
export const MODEL_PARAMETERS: EstimationParameters = {
  // Base traffic reduction rates by route type (percentage)
  baseReductionRates: {
    metro_line: 10.5,     // Metro lines have highest impact
    metro_connection: 5.2, // Connections improve existing network
    road: 12.0            // Roads can have high local impact but may induce demand
  },

  // Higher population density = more potential riders/users
  populationDensityMultiplier: 0.0002,

  // Optimal route lengths for each type (km)
  routeLengthOptimal: {
    metro_line: { min: 15, max: 50 },
    metro_connection: { min: 3, max: 15 },
    road: { min: 2, max: 12 }
  },

  // Time period weights for traffic analysis
  timePeriodWeights: {
    morning_rush: 1.5,
    midday: 0.8,
    evening_rush: 1.5,
    night: 0.4,
    all_day: 1.0
  },

  // Bonus reduction if existing transit share is high
  transitShareBonus: 0.15
};

/**
 * Application default settings
 */
export const APP_SETTINGS: AppSettings = {
  // Default to NYC for demo
  defaultMapCenter: [40.7128, -73.9860],
  defaultZoom: 12,

  routeColors: {
    metro_line: '#e53e3e',
    metro_connection: '#3182ce',
    road: '#38a169'
  },

  maxRoutesAllowed: 10,
  enableHistoricComparison: true
};

/**
 * Get similar historic projects based on route type and length
 */
export function getSimilarProjects(
  routeType: string,
  lengthKm: number,
  limit: number = 3
): HistoricTrafficData[] {
  return HISTORIC_PROJECTS
    .filter(p => p.projectType === routeType)
    .map(p => ({
      ...p,
      similarity: 1 / (1 + Math.abs(p.lengthKm - lengthKm) / 10)
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

/**
 * Get average traffic reduction for a route type from historic data
 */
export function getHistoricAverageReduction(routeType: string): number {
  const relevantProjects = HISTORIC_PROJECTS.filter(
    p => p.projectType === routeType && p.trafficReductionPercent > 0
  );

  if (relevantProjects.length === 0) return 0;

  const sum = relevantProjects.reduce(
    (acc, p) => acc + p.trafficReductionPercent,
    0
  );

  return sum / relevantProjects.length;
}
