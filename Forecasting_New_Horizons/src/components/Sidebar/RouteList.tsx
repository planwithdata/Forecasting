import React from 'react';
import { ProposedRoute, ROUTE_TYPE_LABELS, ROUTE_STYLES } from '../../types';

interface RouteListProps {
  routes: ProposedRoute[];
  selectedRouteId: string | null;
  onSelect: (routeId: string) => void;
  onDelete: (routeId: string) => void;
}

const RouteList: React.FC<RouteListProps> = ({
  routes,
  selectedRouteId,
  onSelect,
  onDelete
}) => {
  return (
    <ul className="route-list">
      {routes.map((route, index) => {
        const style = ROUTE_STYLES[route.type];
        const isSelected = route.id === selectedRouteId;

        return (
          <li
            key={route.id}
            className={`route-item ${isSelected ? 'selected' : ''}`}
            onClick={() => onSelect(route.id)}
          >
            <div className="route-item-header">
              <span
                className="route-color-indicator"
                style={{ backgroundColor: style.color }}
              />
              <span className="route-name">{route.name || `Route ${index + 1}`}</span>
              <button
                className="delete-button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(route.id);
                }}
                aria-label="Delete route"
              >
                ×
              </button>
            </div>

            <div className="route-item-details">
              <span className="route-type">{ROUTE_TYPE_LABELS[route.type]}</span>
              <span className="route-length">{route.lengthKm} km</span>
            </div>

            {route.estimatedStations && route.estimatedStations > 0 && (
              <div className="route-item-extra">
                <span>~{route.estimatedStations} stations</span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default RouteList;
