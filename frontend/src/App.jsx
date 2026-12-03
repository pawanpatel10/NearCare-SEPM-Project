import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import ProtectedRoute, { PublicRoute } from "./components/ProtectedRoute";
import "leaflet/dist/leaflet.css";

// Import all your pages
import LandingPage from "./components/LandingPage";
import Login from "./components/Login";
import EmailVerification from "./components/EmailVerification";
import UserHome from "./components/UserHome";
import ClinicBooking from "./components/ClinicBooking";
import ClinicHome from "./components/ClinicHome";
import ClinicAppointments from "./components/ClinicAppointments";
import ClinicSettings from "./components/ClinicSettings";
import PharmacyHome from "./components/PharmacyHome";
import PharmacyProfile from "./components/PharmacyProfile";
import InventoryScanner from "./components/InventoryScanner";
import PharmacyInventory from "./components/PharmacyInventory";
import PickupReservations from "./components/PickupReservations";
import UserFindMedicines from "./components/UserFindMedicine";
import RoleSelection from "./components/RoleSelection";

function App() {
  return (
    <Router>
      <Routes>
        {/* Landing Page - Default Route */}
        <Route path="/" element={<LandingPage />} />

        {/* Public Routes - Redirect to dashboard if already logged in */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Redirect old signup route to login */}
        <Route path="/signup" element={<Navigate to="/login" />} />

        {/* Email Verification - requires authentication */}
        <Route
          path="/verify-email"
          element={
            <ProtectedRoute>
              <EmailVerification />
            </ProtectedRoute>
          }
        />

        {/* Role Selection - for users without a role */}
        <Route
          path="/select-role"
          element={
            <ProtectedRoute>
              <RoleSelection />
            </ProtectedRoute>
          }
        />

        {/* --- PROTECTED ROUTES --- */}

        {/* 1. Patient Routes */}
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/search-medicines"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserFindMedicines />
            </ProtectedRoute>
          }
        />



        <Route path="/my-pickups" element={
          <ProtectedRoute allowedRoles={["user"]}>
            <PickupReservations role="user" />
          </ProtectedRoute>
        } />
        <Route
          path="/book-appointment/:clinicId"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <ClinicBooking />
            </ProtectedRoute>
          }
        />


        {/* 2. Doctor Routes */}
        <Route
          path="/doctor-dashboard"
          element={
            <ProtectedRoute allowedRoles={["clinic"]}>
              <ClinicHome />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor-dashboard/appointments"
          element={
            <ProtectedRoute allowedRoles={["clinic"]}>
              <ClinicAppointments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/doctor-dashboard/settings"
          element={
            <ProtectedRoute allowedRoles={["clinic"]}>
              <ClinicSettings />
            </ProtectedRoute>
          }
        />

        {/* 3. Pharmacy Routes (Dashboard + Scanner) */}
        <Route
          path="/pharmacy-dashboard"
          element={
            <ProtectedRoute allowedRoles={["pharmacy"]}>
              <PharmacyHome />
            </ProtectedRoute>
          }
        />

        <Route path="/pharmacy/pickups" element={
          <ProtectedRoute allowedRoles={["pharmacy"]}>
            <PickupReservations role="pharmacy" />
          </ProtectedRoute>
        } />
        <Route
          path="/pharmacy/inventory"
          element={
            <ProtectedRoute allowedRoles={["pharmacy"]}>
              <PharmacyInventory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/pharmacy/profile"
          element={
            <ProtectedRoute allowedRoles={["pharmacy"]}>
              <PharmacyProfile />
            </ProtectedRoute>
          }
        />

        {/* THE ONE YOU ASKED FOR: Only Pharmacy can see this */}
        <Route
          path="/inventory-scanner"
          element={
            <ProtectedRoute allowedRoles={["pharmacy"]}>
              <InventoryScanner />
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </Router>
  );
}

export default App;
