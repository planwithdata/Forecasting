import React, { useCallback, useRef } from 'react';
import {
  MapContainer as LeafletMapContainer,
  TileLayer,
  Polyline,
  Popup,
  useMap
} from 'react-leaflet';
import L, { LatLng } from 'leaflet';
import { ProposedRoute, RouteType, ROUTE_STYLES, ROUTE_TYPE_LABELS } from '../../types';
import { APP_SETTINGS } from '../../data/historicData';
import DrawingTools from './DrawingTools';

interface MapContainerProps {
  routes: ProposedRoute[];
  selectedRouteId: string | null;
  isDrawing: boolean;
  drawingType: RouteType | null;
  onRouteCreated: (coordinates: LatLng[], type: RouteType) => void;
  onRouteSelect: (routeId: string) => void;
}

/**
 * Component to handle map zoom/center changes
 */
function MapController({ selectedRouteId, routes }: { selectedRouteId: string | null; routes: ProposedRoute[] }) {
  const map = useMap();

  React.useEffect(() => {
    if (selectedRouteId) {
      const route = routes.find(r => r.id === selectedRouteId);
      if (route && route.coordinates.length > 0) {
        const bounds = L.latLngBounds(route.coordinates as L.LatLngExpression[]);
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [selectedRouteId, routes, map]);

  return null;
}

/**
 * Main map container component
 */
const MapContainerComponent: React.FC<MapContainerProps> = ({
  routes,
  selectedRouteId,
  isDrawing,
  drawingType,
  onRouteCreated,
  onRouteSelect
}) => {
  const mapRef = useRef<L.Map | null>(null);

  const handleCreated = useCallback((e: any) => {
    if (!drawingType) return;

    const layer = e.layer;
    const latLngs = layer.getLatLngs() as LatLng[];

    onRouteCreated(latLngs, drawingType);

    // Remove the drawn layer (we'll render it with our Polyline component)
    layer.remove();
  }, [drawingType, onRouteCreated]);

  return (
    <div className="map-wrapper">
      <LeafletMapContainer
        center={APP_SETTINGS.defaultMapCenter as L.LatLngExpression}
        zoom={APP_SETTINGS.defaultZoom}
        className="map-container"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        <MapController selectedRouteId={selectedRouteId} routes={routes} />

        {/* Drawing tools */}
        {isDrawing && drawingType && (
          <DrawingTools
            routeType={drawingType}
            onCreated={handleCreated}
          />
        )}

        {/* Render existing routes */}
        {routes.map(route => {
          const style = ROUTE_STYLES[route.type];
          const isSelected = route.id === selectedRouteId;

          return (
            <Polyline
              key={route.id}
              positions={route.coordinates as L.LatLngExpression[]}
              pathOptions={{
                color: style.color,
                weight: isSelected ? style.weight + 2 : style.weight,
                opacity: isSelected ? 1 : style.opacity,
                dashArray: style.dashArray
              }}
              eventHandlers={{
                click: () => onRouteSelect(route.id)
              }}
            >
              <Popup>
                <div className="route-popup">
                  <h4>{route.name}</h4>
                  <p>
                    <span className="label">Type:</span>
                    <span className="value">{ROUTE_TYPE_LABELS[route.type]}</span>
                  </p>
                  <p>
                    <span className="label">Length:</span>
                    <span className="value">{route.lengthKm} km</span>
                  </p>
                  {route.estimatedStations && route.estimatedStations > 0 && (
                    <p>
                      <span className="label">Stations:</span>
                      <span className="value">~{route.estimatedStations}</span>
                    </p>
                  )}
                </div>
              </Popup>
            </Polyline>
          );
        })}
      </LeafletMapContainer>

      {/* Map legend */}
      <div className="map-legend">
        <h4>Legend</h4>
        {Object.entries(ROUTE_STYLES).map(([type, style]) => (
          <div key={type} className="legend-item">
            <span
              className="legend-line"
              style={{
                backgroundColor: style.color,
                borderStyle: style.dashArray ? 'dashed' : 'solid'
              }}
            />
            <span className="legend-label">
              {ROUTE_TYPE_LABELS[type as RouteType]}
            </span>
          </div>
        ))}
      </div>

      {/* Drawing mode indicator */}
      {isDrawing && drawingType && (
        <div className="drawing-indicator">
          <div className="indicator-content">
            <span className="indicator-icon">✏️</span>
            <span>Drawing: {ROUTE_TYPE_LABELS[drawingType]}</span>
            <span className="indicator-hint">Click on map to draw line</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapContainerComponent;
