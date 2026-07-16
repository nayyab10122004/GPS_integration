import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapComponent = ({ busLocations, onBusSelect }) => {
  const mapRef = useRef(null);
  const mapContainerRef = useRef(null);
  const markersRef = useRef({});
  const [map, setMap] = useState(null);

  useEffect(() => {
    if (!mapContainerRef.current || map) return;

    const mapInstance = L.map(mapContainerRef.current, {
      center: [33.6844, 73.0479],
      zoom: 13,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(mapInstance);

    setMap(mapInstance);
    mapRef.current = mapInstance;

    return () => {
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!map) return;

    Object.values(markersRef.current).forEach(marker => {
      map.removeLayer(marker);
    });
    markersRef.current = {};

    busLocations.forEach((bus) => {
      const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0'];
      const color = colors[bus.bus_id % colors.length];
      
      const customIcon = L.divIcon({
        className: 'bus-marker',
        html: '<div style="background: ' + color + '; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); font-size: 16px;">🚌</div>',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker(
        [bus.latitude, bus.longitude],
        { icon: customIcon }
      )
      .addTo(map)
      .bindPopup(
        '<div style="padding: 10px; min-width: 200px;">' +
          '<h4 style="margin: 0 0 8px 0; color: #333;">🚌 Bus #' + bus.bus_id + '</h4>' +
          '<div style="border-top: 1px solid #eee; padding-top: 8px;">' +
            '<p style="margin: 4px 0;"><strong>Status:</strong> ' + (bus.status || 'Active') + '</p>' +
            '<p style="margin: 4px 0;"><strong>Speed:</strong> ' + (bus.speed?.toFixed(1) || 0) + ' km/h</p>' +
            '<p style="margin: 4px 0;"><strong>Driver:</strong> ' + (bus.driver || 'Not assigned') + '</p>' +
            '<p style="margin: 4px 0;"><strong>Passengers:</strong> ' + (bus.passengers || 0) + ' students</p>' +
            '<p style="margin: 4px 0;"><strong>Location:</strong> ' + bus.latitude?.toFixed(4) + ', ' + bus.longitude?.toFixed(4) + '</p>' +
          '</div>' +
          '<div style="border-top: 1px solid #eee; margin-top: 8px; padding-top: 6px;">' +
            '<small style="color: #999;">Last Updated: ' + new Date(bus.last_updated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + '</small>' +
          '</div>' +
        '</div>'
      );

      marker.on('click', () => {
        onBusSelect(bus);
      });

      markersRef.current[bus.bus_id] = marker;
    });

  }, [busLocations, map, onBusSelect]);

  return (
    <div 
      ref={mapContainerRef} 
      style={{
        width: '100%',
        height: '100%',
        minHeight: '500px',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    />
  );
};

export default MapComponent;