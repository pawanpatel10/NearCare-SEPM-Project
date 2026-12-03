import { useState } from "react";
import { createRoot } from "react-dom/client";
import OSMMapView from "./components/OSMMapView";
import "./index.css";

const origin = [26.84802, 80.9468];
const destinations = [
  { id: "pharmacy", name: "Sample pharmacy", placeType: "pharmacy", lat: 26.8544, lon: 80.9474 },
  { id: "clinic", name: "Sample clinic", placeType: "clinic", lat: 26.8596, lon: 80.9341 },
];

function RoutingPreview() {
  const [destination, setDestination] = useState(destinations[0]);

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <h1 className="text-2xl font-bold text-slate-900">NearCare routing preview</h1>
      <p className="text-slate-700">Lucknow, Uttar Pradesh, India. Choose a sample destination and switch between driving and walking.</p>
      <div className="flex flex-wrap gap-2">
        {destinations.map((place) => (
          <button
            key={place.id}
            type="button"
            aria-pressed={destination.id === place.id}
            className="rounded border border-blue-700 bg-white px-3 py-2 font-semibold text-blue-800 aria-pressed:bg-blue-800 aria-pressed:text-white"
            onClick={() => setDestination(place)}
          >
            {place.name}
          </button>
        ))}
      </div>
      <div className="h-[70vh] min-h-80 overflow-hidden rounded-lg border border-slate-300">
        <OSMMapView
          userLocation={origin}
          pharmacies={destinations}
          selectedPlace={destination}
          onSelectPlace={setDestination}
        />
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<RoutingPreview />);
