import React, { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-draw';
import { RouteType, ROUTE_STYLES } from '../../types';

interface DrawingToolsProps {
  routeType: RouteType;
  onCreated: (e: any) => void;
}

/**
 * Drawing tools component using Leaflet Draw
 * Enables polyline drawing on the map
 */
const DrawingTools: React.FC<DrawingToolsProps> = ({ routeType, onCreated }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const style = ROUTE_STYLES[routeType];

    // Create a feature group for drawn items
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);

    // Configure draw control
    const drawControl = new L.Control.Draw({
      position: 'topright',
      draw: {
        polyline: {
          shapeOptions: {
            color: style.color,
            weight: style.weight,
            opacity: style.opacity,
            dashArray: style.dashArray || undefined
          },
          metric: true,
          feet: false
        },
        polygon: false,
        circle: false,
        circlemarker: false,
        marker: false,
        rectangle: false
      },
      edit: {
        featureGroup: drawnItems,
        remove: false,
        edit: false
      }
    });

    map.addControl(drawControl);

    // Handle draw created event
    const handleCreated = (e: any) => {
      drawnItems.addLayer(e.layer);
      onCreated(e);
    };

    map.on(L.Draw.Event.CREATED, handleCreated);

    // Cleanup
    return () => {
      map.off(L.Draw.Event.CREATED, handleCreated);
      map.removeControl(drawControl);
      map.removeLayer(drawnItems);
    };
  }, [map, routeType, onCreated]);

  return null;
};

export default DrawingTools;
