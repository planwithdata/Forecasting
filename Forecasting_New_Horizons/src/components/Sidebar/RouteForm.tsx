import React, { useState, useEffect } from 'react';
import { ProposedRoute, RouteType, ROUTE_TYPE_LABELS } from '../../types';

interface RouteFormProps {
  route: ProposedRoute;
  onUpdate: (updates: Partial<ProposedRoute>) => void;
}

const RouteForm: React.FC<RouteFormProps> = ({ route, onUpdate }) => {
  const [name, setName] = useState(route.name);

  useEffect(() => {
    setName(route.name);
  }, [route.id, route.name]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };

  const handleNameBlur = () => {
    if (name !== route.name) {
      onUpdate({ name });
    }
  };

  return (
    <div className="route-form">
      <h4>Edit Route</h4>

      <div className="form-group">
        <label htmlFor="route-name">Name</label>
        <input
          id="route-name"
          type="text"
          value={name}
          onChange={handleNameChange}
          onBlur={handleNameBlur}
          placeholder="Enter route name"
        />
      </div>

      <div className="form-info">
        <div className="info-row">
          <span className="info-label">Type:</span>
          <span className="info-value">{ROUTE_TYPE_LABELS[route.type]}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Length:</span>
          <span className="info-value">{route.lengthKm} km</span>
        </div>
        {route.estimatedStations && route.estimatedStations > 0 && (
          <div className="info-row">
            <span className="info-label">Est. Stations:</span>
            <span className="info-value">~{route.estimatedStations}</span>
          </div>
        )}
        <div className="info-row">
          <span className="info-label">Created:</span>
          <span className="info-value">
            {route.createdAt.toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RouteForm;
