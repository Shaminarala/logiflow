import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const stops = [
  [21.197, 72.796, 'Adajan Hub'],
  [21.191, 72.775, 'Pal Area'],
  [21.141, 72.770, 'Vesu Hub'],
  [21.223, 72.832, 'Katargam Hub']
];

export default function RoutesMap() {
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <h1>Routes & Map</h1>
          <p>Surat bike delivery hubs and rider route visualization using OpenStreetMap</p>
        </div>
      </div>
      <div className="workflow-grid">
        <article className="panel route-list">
          <h2>Routes List</h2>
          {['Adajan Bike Route', 'Vesu Express Bike Route', 'Pal - LP Savani Route', 'Katargam Rider Route'].map((route, index) => (
            <div className="route-item" key={route}>
              <strong>RTE-00{index + 1}</strong>
              <span>{route}</span>
              <small>{index === 1 ? 'Completed' : 'Active'}</small>
            </div>
          ))}
        </article>
        <article className="panel wide map-panel">
          <h2>Surat Delivery Map</h2>
          <MapContainer center={[21.18, 72.8]} zoom={12} scrollWheelZoom={false} className="map">
            <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Polyline positions={stops.map(([lat, lng]) => [lat, lng])} color="#e11d2f" />
            {stops.map(([lat, lng, label]) => (
              <Marker key={label} position={[lat, lng]}>
                <Popup>{label}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </article>
      </div>
    </section>
  );
}

