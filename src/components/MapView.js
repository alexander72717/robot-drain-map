import React, { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import route from "../data/route.json";
import "./MapView.css";

// Iconos de colores según estado
const colorIcon = (color) =>
  new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  });

// Ajustar vista
function FitBounds({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (!coords || coords.length === 0) return;
    map.fitBounds(coords, { padding: [60, 60] });
  }, [coords, map]);
  return null;
}

// Genera puntos a lo largo de la ruta cada 'distanceStep' posiciones
function generateDrains(routeCoords, distanceStep = 5) {
  const drains = [];
  for (let i = 0; i < routeCoords.length; i += distanceStep) {
    const coord = routeCoords[i];
    const nivel = Math.floor(Math.random() * 100);
    const residuos = ["Bajo", "Medio", "Alto"][Math.floor(Math.random() * 3)];
    const estado =
      nivel > 75 || residuos === "Alto"
        ? "Crítico"
        : nivel > 45 || residuos === "Medio"
        ? "Moderado"
        : "Normal";
    drains.push({
      id: `D-${i}`,
      lat: coord[1],
      lon: coord[0],
      name: `Desagüe ${i}`,
      nivelAgua: nivel,
      residuos,
      estado,
      exterior: `/media/exterior-${(i % 10) + 1}.jpg`,
      lastScan: `/media/scan-${(i % 10) + 1}.jpg`,
      model3d: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
      lastInspection: new Date().toISOString().slice(0, 10),
      notes: nivel > 75 ? "Alto riesgo" : "Condición aceptable",
    });
  }
  return drains;
}

export default function MapView() {
  const [drains, setDrains] = useState([]);
  const [selected, setSelected] = useState(null);

  // Extraer coordenadas de la ruta
  const routeCoords = useMemo(() => route.features[0].geometry.coordinates, [route]);

  useEffect(() => {
    const generated = generateDrains(routeCoords, 2); // Ajusta distancia
    setDrains(generated);
  }, [routeCoords]);

  const coordsBounds = useMemo(
    () => drains.map((d) => [d.lat, d.lon]),
    [drains]
  );

  const getIconByEstado = (estado) => {
    if (estado === "Crítico") return colorIcon("red");
    if (estado === "Moderado") return colorIcon("orange");
    return colorIcon("green");
  };

  return (
    <div className="layout-container">
      <div className="map-container">
        <MapContainer center={[6.03, -75.38]} zoom={14} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <FitBounds coords={coordsBounds} />
          <Polyline positions={routeCoords.map(c => [c[1], c[0]])} color="#2266cc" weight={6} opacity={0.8} />
          {drains.map((d) => (
            <Marker
              key={d.id}
              position={[d.lat, d.lon]}
              icon={getIconByEstado(d.estado)}
              eventHandlers={{ click: () => setSelected(d) }}
            >
              <Popup>
                <strong>{d.name}</strong>
                <br />
                Estado: {d.estado}
                <br />
                Nivel agua: {d.nivelAgua}%
                <br />
                Residuos: {d.residuos}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      {selected && (
        <div className="side-menu">
          <h2>{selected.name}</h2>
          <p><strong>Estado:</strong> {selected.estado}</p>
          <p><strong>Nivel de Agua:</strong> {selected.nivelAgua}%</p>
          <p><strong>Residuos:</strong> {selected.residuos}</p>
          <p><strong>Última inspección:</strong> {selected.lastInspection}</p>
          <p><strong>Notas:</strong> {selected.notes}</p>
          <p><strong>Imagen Exterior:</strong> <img src={selected.exterior} alt="exterior" width="100%" /></p>
          <p><strong>Último Escaneo 3D:</strong></p>
          <model-viewer src={selected.model3d} camera-controls auto-rotate style={{ width: "100%", height: "200px" }} />
        </div>
      )}
    </div>
  );
}
