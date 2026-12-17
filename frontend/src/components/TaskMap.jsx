import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
      iconUrl: markerIcon,
      shadowUrl: markerShadow,
      iconSize: [25, 41],
      iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const TaskMap = ({ tasks, center = [20.5937, 78.9629], onAction }) => {
      const navigate = useNavigate();

      return (
            <div style={{ height: '500px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb', marginBottom: '2rem' }}>
                  <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {tasks.map(task => {
                              if (!task.locationCoordinates || !task.locationCoordinates.coordinates) return null;
                              const [lng, lat] = task.locationCoordinates.coordinates;
                              return (
                                    <Marker key={task._id} position={[lat, lng]}>
                                          <Popup>
                                                <div style={{ padding: '5px' }}>
                                                      <h4 style={{ margin: '0 0 5px 0' }}>{task.title}</h4>
                                                      <p style={{ margin: '0 0 10px 0', fontSize: '0.85rem' }}>{task.location}</p>
                                                      <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', fontWeight: 'bold' }}>₹{task.budget || 0}</p>
                                                      <button
                                                            onClick={() => onAction(task)}
                                                            style={{
                                                                  background: '#4f46e5',
                                                                  color: 'white',
                                                                  border: 'none',
                                                                  padding: '5px 10px',
                                                                  borderRadius: '4px',
                                                                  cursor: 'pointer',
                                                                  fontSize: '0.8rem',
                                                                  width: '100%'
                                                            }}
                                                      >
                                                            Request to Help
                                                      </button>
                                                </div>
                                          </Popup>
                                    </Marker>
                              );
                        })}
                  </MapContainer>
            </div>
      );
};

export default TaskMap;
