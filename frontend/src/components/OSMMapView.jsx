import { useEffect, useState } from "react";
import { Circle, MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIconRetina from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";

const pin = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function RouteViewport({ coordinates }) {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(L.latLngBounds(coordinates), { padding: [24, 24], maxZoom: 17 });
  }, [map, coordinates]);

  return null;
}

function RouteMap({ userLocation, pharmacies, accuracy, selectedPlace, onSelectPlace }) {
  const [mode, setMode] = useState("car");
  const [result, setResult] = useState(null);
  const [originLat, originLon] = userLocation;
  const destinationLat = selectedPlace?.lat;
  const destinationLon = selectedPlace?.lon;
  const hasDestination = Number.isFinite(destinationLat) && Number.isFinite(destinationLon);
  const routeKey = hasDestination
    ? [originLat, originLon, destinationLat, destinationLon, mode].join(":")
    : null;
  const current = routeKey && result?.key === routeKey ? result : null;
  const route = current?.route;

  useEffect(() => {
    if (!routeKey) return;

    let active = true;
    // Coalesce rapid changes to the destination, location fix, or travel mode.
    const timer = setTimeout(() => {
      const router = L.Routing.osrmv1({
        serviceUrl: `https://routing.openstreetmap.de/routed-${mode}/route/v1`,
        profile: mode,
        useHints: false,
        timeout: 15000,
      });

      router.route(
        [
          L.Routing.waypoint(L.latLng(originLat, originLon)),
          L.Routing.waypoint(L.latLng(destinationLat, destinationLon)),
        ],
        (error, routes) => {
          if (!active) return;
          const route = routes?.[0];
          setResult({
            key: routeKey,
            route: !error && route?.coordinates?.length > 1 ? route : null,
          });
        },
        null,
        { alternatives: false },
      );
    }, 1000);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [routeKey, originLat, originLon, destinationLat, destinationLon, mode]);

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-2 bg-white p-3 text-sm text-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="route-mode" className="font-semibold">Travel mode</label>
          <select
            id="route-mode"
            value={mode}
            onChange={(event) => setMode(event.target.value)}
            className="rounded border border-slate-300 bg-white px-2 py-1"
          >
            <option value="car">Driving</option>
            <option value="foot">Walking</option>
          </select>
        </div>
        <p role="status">
          {!routeKey && "Select a pharmacy or clinic to get directions."}
          {routeKey && !current && `Finding a route to ${selectedPlace.name}…`}
          {current && !route && "No route is available. Try a different destination or travel mode."}
          {route && `${selectedPlace.name} · ${(route.summary.totalDistance / 1000).toFixed(1)} km · ${Math.max(1, Math.round(route.summary.totalTime / 60))} min`}
        </p>
      </div>
      <MapContainer center={userLocation} zoom={15} className="min-h-0 flex-1">
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · Routing: <a href="https://routing.openstreetmap.de/about.html">OSRM / FOSSGIS</a> · <a href="https://www.openstreetmap.org/fixthemap">Fix the map</a>'}
        />
        <Marker position={userLocation} icon={pin}>
          <Popup>You are here</Popup>
        </Marker>
        {accuracy > 0 && (
          <Circle center={userLocation} radius={accuracy} pathOptions={{ color: "#2563eb" }} />
        )}
        {pharmacies.filter(({ lat, lon }) => Number.isFinite(lat) && Number.isFinite(lon)).map((place) => (
          <Marker key={`${place.placeType}-${place.inventoryId ?? place.id}`} position={[place.lat, place.lon]} icon={pin}>
            <Popup>
              <strong>{place.name}</strong>
              <button type="button" className="mt-2 block font-semibold text-blue-700" onClick={() => onSelectPlace(place)}>
                Get directions
              </button>
            </Popup>
          </Marker>
        ))}
        {route && (
          <>
            <Polyline positions={route.coordinates} pathOptions={{ color: "#2563eb", weight: 5 }} />
            <RouteViewport coordinates={route.coordinates} />
          </>
        )}
      </MapContainer>
    </div>
  );
}

export default RouteMap;
