# Forecasting New Horizons

A traffic impact estimation application that allows users to propose new transportation infrastructure (metro lines, metro connections, roads) on an interactive map and see estimated traffic reduction based on historic data.

## Features

- **Interactive Map**: View neighborhoods using OpenStreetMap/CARTO base layers
- **Drawing Tools**: Draw proposed transportation routes directly on the map
- **Three Route Types**:
  - **Metro Line**: New metro/subway lines with the highest traffic reduction potential
  - **Metro Connection**: Extensions or connections to existing metro networks
  - **Road**: New roads or road improvements
- **Traffic Impact Estimation**: Get estimates based on:
  - Route length and type
  - Population density of affected zones
  - Historic transit project data
  - Current traffic patterns
- **Detailed Results**:
  - Overall traffic reduction percentage
  - Vehicles removed daily
  - CO2 emissions reduction
  - Commute time savings
  - Estimated project cost
  - Zone-by-zone impact breakdown
  - Comparison with similar historic projects

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Mapping**: Leaflet + React-Leaflet
- **Drawing**: Leaflet Draw
- **Styling**: Custom CSS with CSS variables
- **State Management**: React hooks

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
# Navigate to the project directory
cd Forecasting_New_Horizons

# Install dependencies
npm install

# Start the development server
npm start
```

The app will be available at `http://localhost:3000`

## Usage

1. **Select Route Type**: Click on "Metro Line", "Metro Connection", or "Road" in the sidebar
2. **Draw on Map**: Click on the map to start drawing, click additional points to extend the route, double-click to finish
3. **View Results**: Switch to the "Results" tab to see traffic impact estimates
4. **Compare**: Draw multiple routes to see combined impact

## Traffic Estimation Model

The traffic reduction estimates are calculated using:

### Base Reduction Rates
- Metro Line: ~10.5% base reduction
- Metro Connection: ~5.2% base reduction
- Road: ~12% base reduction (but may induce demand)

### Modifiers
- **Population Density**: Higher density areas see more impact
- **Route Length**: Optimal lengths vary by type
- **Transit Share Bonus**: Areas with existing high transit usage benefit more
- **Historic Calibration**: Estimates are blended with real-world data

### Reference Data
The model uses data from real transit projects including:
- Delhi Metro Blue Line
- London Crossrail (Elizabeth Line)
- Singapore Circle Line
- Los Angeles Metro Expo Line
- Mumbai Coastal Road
- And more...

## Project Structure

```
Forecasting_New_Horizons/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Map/
│   │   │   ├── MapContainer.tsx    # Main map component
│   │   │   └── DrawingTools.tsx    # Leaflet Draw integration
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.tsx         # Main sidebar container
│   │   │   ├── RouteList.tsx       # List of proposed routes
│   │   │   ├── RouteForm.tsx       # Route editing form
│   │   │   └── TrafficResults.tsx  # Impact estimation display
│   │   └── common/
│   │       └── Button.tsx
│   ├── hooks/
│   │   └── useTrafficEstimation.ts # Custom hooks for state
│   ├── models/
│   │   └── trafficModel.ts         # Traffic estimation logic
│   ├── data/
│   │   └── historicData.ts         # Historic project data
│   ├── types/
│   │   └── index.ts                # TypeScript interfaces
│   ├── styles/
│   │   └── index.css               # Application styles
│   ├── App.tsx                     # Main app component
│   └── index.tsx                   # Entry point
├── package.json
├── tsconfig.json
└── README.md
```

## Customization

### Adding New Traffic Zones

Edit `src/data/historicData.ts` to add traffic zones:

```typescript
const SAMPLE_TRAFFIC_ZONES: TrafficZone[] = [
  {
    id: 'your-zone-id',
    name: 'Zone Name',
    bounds: { north: 40.0, south: 39.9, east: -73.9, west: -74.0 },
    populationDensity: 15000, // people per km²
    currentTrafficVolume: 200000, // vehicles per day
    averageCommuteTime: 35, // minutes
    publicTransitShare: 40 // percentage
  }
];
```

### Adding Historic Projects

Add reference projects for better estimates:

```typescript
const HISTORIC_PROJECTS: HistoricTrafficData[] = [
  {
    projectName: 'New Project Name',
    projectType: 'metro_line',
    lengthKm: 25,
    yearCompleted: 2023,
    trafficReductionPercent: 12,
    affectedZones: ['Zone 1', 'Zone 2'],
    ridership: 100000,
    costBillion: 2.5
  }
];
```

## Limitations

- Estimates are based on simplified models and historic data
- Real-world traffic reduction depends on many factors not captured here
- Population and traffic data is simulated for demonstration
- Does not account for induced demand from new roads

## Future Enhancements

- [ ] Integration with real census/traffic APIs
- [ ] Time-series analysis for rush hour patterns
- [ ] Cost-benefit analysis tools
- [ ] Multi-modal transport integration
- [ ] Export proposals to GeoJSON
- [ ] Collaborative editing features
- [ ] Machine learning model for predictions

## License

MIT License - See LICENSE file for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## Acknowledgments

- OpenStreetMap for map data
- CARTO for map tiles
- Historic data from various transit agencies and urban planning research
