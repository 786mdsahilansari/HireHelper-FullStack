import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in Leaflet + React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
      iconUrl: markerIcon,
      shadowUrl: markerShadow,
      iconSize: [25, 41],
      iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const LocationMarker = ({ position, setPosition }) => {
      useMapEvents({
            click(e) {
                  setPosition([e.latlng.lat, e.latlng.lng]);
            },
      });

      return position === null ? null : (
            <Marker position={position}></Marker>
      );
};

const ChangeView = ({ center }) => {
      const map = useMap();
      useEffect(() => {
            if (center) map.setView(center, map.getZoom());
      }, [center, map]);
      return null;
};

const LocationSelector = ({ onLocationChange, initialPosition = null }) => {
      const [position, setPosition] = useState(initialPosition || [20.5937, 78.9629]); // Default to India center
      const [loading, setLoading] = useState(!initialPosition);

      useEffect(() => {
            if (!initialPosition && navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                        (pos) => {
                              const newPos = [pos.coords.latitude, pos.coords.longitude];
                              setPosition(newPos);
                              onLocationChange(newPos);
                              setLoading(false);
                        },
                        () => {
                              setLoading(false);
                        }
                  );
            }
      }, []);

      const handlePositionChange = (newPos) => {
            setPosition(newPos);
            onLocationChange(newPos);
      };

      if (loading) return <div className="map-loading">Detecting your location...</div>;

      return (
            <div style={{ height: '300px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e5e7eb', marginBottom: '1rem' }}>
                  <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <ChangeView center={position} />
                        <LocationMarker position={position} setPosition={handlePositionChange} />
                  </MapContainer>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                        Click on the map to refine the task location.
                  </p>
            </div>
      );
};

export default LocationSelector;
