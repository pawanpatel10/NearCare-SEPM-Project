import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

function openOfflineAccess() {
  window.location.replace("/offline.html");
}

async function startApp() {
  if (!navigator.onLine) {
    openOfflineAccess();
    return;
  }

  const root = createRoot(document.getElementById("root"));

  if (!import.meta.env.VITE_API_KEY || !import.meta.env.VITE_AUTH_DOMAIN || !import.meta.env.VITE_PROJECT_ID) {
    root.render(
      <main className="mx-auto max-w-xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">NearCare</h1>
        <p>Firebase configuration is required to sign in and search live stock.</p>
        <a className="font-semibold text-teal-800 underline" href="/offline.html">Offline access</a>
      </main>,
    );
    return;
  }

  const [{ default: App }, { AuthProvider }, { LocationProvider }] = await Promise.all([
    import("./App.jsx"),
    import("./context/AuthContext.jsx"),
    import("./context/LocationContext.jsx"),
  ]);

  root.render(
    <StrictMode>
      <LocationProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </LocationProvider>
    </StrictMode>,
  );
}

startApp();
