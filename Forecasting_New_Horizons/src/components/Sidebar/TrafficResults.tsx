import React from 'react';
import { TrafficEstimation, ProposedRoute, ROUTE_TYPE_LABELS } from '../../types';

interface TrafficResultsProps {
  estimation: TrafficEstimation | null;
  combinedEstimation: {
    totalReduction: number;
    totalVehicles: number;
    totalCost: number;
    totalCO2: number;
  } | null;
  selectedRoute: ProposedRoute | undefined;
  isCalculating: boolean;
  routeCount: number;
}

const TrafficResults: React.FC<TrafficResultsProps> = ({
  estimation,
  combinedEstimation,
  selectedRoute,
  isCalculating,
  routeCount
}) => {
  if (isCalculating) {
    return (
      <div className="results-loading">
        <div className="spinner"></div>
        <p>Calculating traffic impact...</p>
      </div>
    );
  }

  if (routeCount === 0) {
    return (
      <div className="empty-state">
        <p>No routes to analyze.</p>
        <p>Draw routes on the map to see traffic impact estimates.</p>
      </div>
    );
  }

  if (!estimation && !combinedEstimation) {
    return (
      <div className="empty-state">
        <p>Select a route to view its traffic impact estimation.</p>
      </div>
    );
  }

  return (
    <div className="traffic-results">
      {/* Combined results for multiple routes */}
      {combinedEstimation && routeCount > 1 && (
        <div className="combined-results">
          <h3>Combined Impact ({routeCount} routes)</h3>

          <div className="results-grid">
            <div className="result-card highlight">
              <span className="result-value">
                {Math.round(combinedEstimation.totalReduction * 10) / 10}%
              </span>
              <span className="result-label">Total Traffic Reduction</span>
            </div>

            <div className="result-card">
              <span className="result-value">
                {combinedEstimation.totalVehicles.toLocaleString()}
              </span>
              <span className="result-label">Vehicles Removed Daily</span>
            </div>

            <div className="result-card">
              <span className="result-value">
                {Math.round(combinedEstimation.totalCO2).toLocaleString()}
              </span>
              <span className="result-label">Tons CO₂ Saved/Year</span>
            </div>

            <div className="result-card">
              <span className="result-value">
                ${Math.round(combinedEstimation.totalCost * 10) / 10}B
              </span>
              <span className="result-label">Estimated Total Cost</span>
            </div>
          </div>
        </div>
      )}

      {/* Individual route results */}
      {estimation && selectedRoute && (
        <div className="individual-results">
          <h3>
            {selectedRoute.name} Impact
            <span className="route-type-badge">
              {ROUTE_TYPE_LABELS[selectedRoute.type]}
            </span>
          </h3>

          <div className="results-grid">
            <div className="result-card highlight">
              <span className="result-value">
                {estimation.overallReductionPercent}%
              </span>
              <span className="result-label">Traffic Reduction</span>
            </div>

            <div className="result-card">
              <span className="result-value">
                {estimation.vehiclesRemovedDaily.toLocaleString()}
              </span>
              <span className="result-label">Vehicles Removed/Day</span>
            </div>

            <div className="result-card">
              <span className="result-value">
                {estimation.co2ReductionTonsYearly.toLocaleString()}
              </span>
              <span className="result-label">Tons CO₂ Saved/Year</span>
            </div>

            <div className="result-card">
              <span className="result-value">
                {estimation.commuteTimeSavedMinutes} min
              </span>
              <span className="result-label">Commute Time Saved</span>
            </div>

            {estimation.estimatedRidership && (
              <div className="result-card">
                <span className="result-value">
                  {estimation.estimatedRidership.toLocaleString()}
                </span>
                <span className="result-label">Est. Daily Ridership</span>
              </div>
            )}

            <div className="result-card">
              <span className="result-value">
                ${estimation.estimatedCostBillion}B
              </span>
              <span className="result-label">Estimated Cost</span>
            </div>
          </div>

          <div className="confidence-indicator">
            <span className="confidence-label">Confidence:</span>
            <span className={`confidence-value ${estimation.confidenceLevel}`}>
              {estimation.confidenceLevel.charAt(0).toUpperCase() +
                estimation.confidenceLevel.slice(1)}
            </span>
          </div>

          {/* Affected zones */}
          {estimation.breakdownByZone.length > 0 && (
            <div className="zone-breakdown">
              <h4>Impact by Zone</h4>
              <table className="zone-table">
                <thead>
                  <tr>
                    <th>Zone</th>
                    <th>Current</th>
                    <th>Reduction</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {estimation.breakdownByZone.map(zone => (
                    <tr key={zone.zoneId}>
                      <td>{zone.zoneName}</td>
                      <td>{(zone.currentTraffic / 1000).toFixed(0)}k</td>
                      <td>-{(zone.estimatedReduction / 1000).toFixed(1)}k</td>
                      <td className="change-negative">-{zone.percentChange}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Historic comparisons */}
          {estimation.comparisonProjects.length > 0 && (
            <div className="historic-comparisons">
              <h4>Similar Historic Projects</h4>
              <ul className="comparison-list">
                {estimation.comparisonProjects.map((project, idx) => (
                  <li key={idx} className="comparison-item">
                    <div className="comparison-header">
                      <span className="project-name">{project.projectName}</span>
                      <span className="project-year">{project.yearCompleted}</span>
                    </div>
                    <div className="comparison-details">
                      <span>{project.lengthKm} km</span>
                      <span className="separator">•</span>
                      <span>{project.trafficReductionPercent}% reduction</span>
                      {project.ridership && (
                        <>
                          <span className="separator">•</span>
                          <span>{(project.ridership / 1000).toFixed(0)}k riders/day</span>
                        </>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Affected population */}
          <div className="affected-population">
            <h4>Affected Area</h4>
            <p>
              <strong>{estimation.affectedPopulation.toLocaleString()}</strong> people
              in the service area would benefit from this route.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrafficResults;
