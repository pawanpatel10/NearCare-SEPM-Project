# NearCare

**Healthcare Made Accessible, One Click Away**

NearCare is a role-based healthcare platform and Progressive Web App (PWA) that connects **Patients**, **Pharmacies**, and **Clinics** in real time. Patients can locate nearby pharmacies with required medicines in stock, reserve pickups, navigate with turn-by-turn routing, and book clinic queue tokens—reducing wait times and effort, especially for elderly users.

[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-12-dd2c00?style=flat-square&logo=firebase&logoColor=white)](https://firebase.google.com/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-Flash-4285f4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![Leaflet](https://img.shields.io/badge/Leaflet-OpenStreetMap-199900?style=flat-square&logo=leaflet&logoColor=white)](https://leafletjs.com/)

[Features](#features) • [Architecture](#architecture) • [Tech Stack](#tech-stack) • [Quick Start](#quick-start) • [Firestore Rules](#firestore-security-rules) • [Project Structure](#project-structure)

---

## Features

### For Patients

| Feature | Description |
| :--- | :--- |
| **Medicine & Clinic Search** | Search nearby pharmacies with real-time stock availability or browse clinics, sorted by Haversine distance from your live GPS location. |
| **Pickup Reservations** | Request a specific quantity (`1–99`) directly from medicine search results and track request status (`pending`, `confirmed`, `declined`, `cancelled`) under **My pickups**. |
| **Interactive Maps & Routing** | View pharmacy and clinic pins on OpenStreetMap via Leaflet with OSRM turn-by-turn directions in **Driving** and **Walking** modes. |
| **Clinic Token Booking** | Reserve a consultation token at nearby clinics with duplicate-booking protection and live waiting queue visibility. |
| **Offline & Emergency Access** | PWA offline fallback (`/offline.html`) stores the last 3 medicine searches locally and provides one-tap emergency dialing (`102`, `108`). |

### For Pharmacies

| Feature | Description |
| :--- | :--- |
| **AI Inventory Scanner** | Capture or upload photos of medicine shelves or strips; client-side image compression and Google Gemini extract medicine names, dosages, types, and estimated quantities for review before saving. |
| **Real-Time Stock Management** | Add medicines manually, edit stock levels and pricing inline, track expiry dates, and remove out-of-date items with live Firestore sync. |
| **Transactional Pickup Fulfillment** | Review incoming **Pickup requests**; confirming a request deducts stock atomically in the same Firestore transaction (`lastConfirmedPickupId`). |
| **Store Profile & Geocoding** | Set pharmacy details, operating hours, and exact coordinates using interactive map pin placement or OpenStreetMap Nominatim address search. |
| **Inventory Dashboard** | Monitor total listed medicines, low-stock alerts (`<= 10` units), and out-of-stock items at a glance. |

### For Clinics and Doctors

| Feature | Description |
| :--- | :--- |
| **Live Queue Control** | Call the next waiting patient, complete the active consultation, and broadcast real-time **Now Serving** token updates. |
| **Booking Availability Toggle** | Open or pause incoming patient bookings directly from the doctor dashboard. |
| **Appointment Timeline** | Track `waiting`, `serving`, and `completed` patient tokens in real time. |
| **Clinic Settings** | Configure clinic name, address, consultation fees, opening/closing times, average time per patient, and GPS coordinates. |

---

## Architecture

### Role-Based Workflow

```mermaid
flowchart LR
    A[Landing Page] --> B[Google Sign-In / Email Link]
    B --> C{Role Assigned?}
    C -- No --> D[Role & Location Setup]
    D --> E[Patient /home]
    D --> F[Pharmacy /pharmacy-dashboard]
    D --> G[Clinic /doctor-dashboard]
    C -- Yes --> E
    C -- Yes --> F
    C -- Yes --> G
```

### Core Modules

1. **Authentication & Role Guards (`AuthContext.jsx`, `ProtectedRoute.jsx`)**
   - `Login.jsx` authenticates users via Firebase Google Sign-In (`signInWithPopup`), while `EmailVerification.jsx` supports Firebase Email Link verification (`/verify-email`).
   - First-time users complete onboarding on `/select-role` (`RoleSelection.jsx`), choosing a role (`user`, `pharmacy`, or `clinic`) and capturing coordinates via Nominatim geocoding or browser GPS.
   - `ProtectedRoute` enforces role-based access control and redirects mismatched routes to the user's assigned dashboard.

2. **AI Medicine Shelf Scanner (`InventoryScanner.jsx`, `aiService.js`)**
   - Compresses uploaded shelf or strip images on an HTML5 canvas to a maximum dimension of `1024px`.
   - Converts the image to Base64 and prompts Google Gemini (`gemini-flash-latest`) via `@google/generative-ai` to return a structured JSON array (`name`, `dosage`, `type`, `estimated_stock`).
   - Allows pharmacy staff to inspect, edit, add pricing/expiry dates, and batch-save entries to `pharmacy_inventory`.

3. **Transactional Pickup Reservations (`pickupReservations.js`, `PickupRequestForm.jsx`, `PickupReservations.jsx`)**
   - Pending pickup requests leave listed stock available until confirmed.
   - Patients can cancel pending requests; pharmacy staff can confirm or decline them.
   - Confirming executes a Firestore `runTransaction` that verifies stock sufficiency, updates `stock` and `lastConfirmedPickupId` on `pharmacy_inventory`, and sets the reservation status to `confirmed`.

4. **Maps, Geolocation & PWA Offline Mode (`LocationContext.jsx`, `OSMMapView.jsx`, `offlineSearch.js`, `vite.config.js`)**
   - `LocationContext` uses `navigator.geolocation.watchPosition` to refine location accuracy and shares coordinates across searches.
   - `OSMMapView` renders OpenStreetMap tiles with `react-leaflet` and queries OSRM (`routing.openstreetmap.de`) via `leaflet-routing-machine` for driving and walking routes. A standalone route preview is available at `/routing-preview.html`.
   - `vite-plugin-pwa` builds a service worker with a Workbox `NetworkOnly` navigation fallback to `/offline.html`, where `OfflineAccess.jsx` surfaces emergency numbers (`102`, `108`) and up to 3 cached searches (20 results each) from `localStorage`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 7, React Router DOM 7, Tailwind CSS 4, Framer Motion, Lucide React |
| **Backend & Database** | Firebase Authentication, Cloud Firestore, Firestore Security Rules |
| **AI / Vision** | Google Generative AI SDK (`@google/generative-ai`), Gemini Flash (`gemini-flash-latest`) |
| **Maps & Routing** | Leaflet, React Leaflet 5, Leaflet Routing Machine, OpenStreetMap, Nominatim, OSRM |
| **Offline & PWA** | `vite-plugin-pwa`, Workbox, Browser `localStorage` |

---

## Quick Start

### Prerequisites

- **Node.js** 18 or higher and **npm**
- A **Firebase** project with **Authentication** (Google provider / Email Link) and **Cloud Firestore** enabled
- A **Google AI (Gemini) API Key** from [Google AI Studio](https://aistudio.google.com/)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/pawanpatel10/NearCare-SEPM-Project.git
cd NearCare-SEPM-Project

# 2. Navigate to the frontend directory
cd frontend

# 3. Install dependencies
npm install
```

### Environment Configuration

Create a `.env` file inside the `frontend/` directory with the following variables:

```env
# Firebase Configuration (required by src/firebaseConfig.js and src/main.jsx)
VITE_API_KEY=your_firebase_api_key
VITE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_PROJECT_ID=your_project_id

# Application URL for email verification redirects (optional, defaults to http://localhost:5173)
VITE_APP_URL=http://localhost:5173

# Google Gemini AI (required for AI Inventory Scanner)
VITE_GEMINI_API_KEY=your_gemini_api_key
```

> **Note:** `storageBucket`, `messagingSenderId`, and `appId` are currently configured in `frontend/src/firebaseConfig.js`. Update them there if pointing to your own Firebase project.

### Running Locally

```bash
# Start development server (exposes host via vite --host)
npm run dev

# Build production bundle (includes app and offline.html entrypoints)
npm run build

# Preview production build locally
npm run preview

# Run ESLint
npm run lint
```

The application will be available at `http://localhost:5173`. Additional standalone pages:
- `http://localhost:5173/offline.html` — Offline emergency access & cached search viewer
- `http://localhost:5173/routing-preview.html` — Sample Lucknow routing preview for driving/walking modes

---

## Firestore Security Rules

To enable **Pickup Reservations** in your Firebase project, merge the `match /pickup_reservations/{pickupId}` block from [`firebase/pickup-reservations.rules`](firebase/pickup-reservations.rules) into your project's existing Firestore rules while preserving your existing collection rules:

- Search and request flows require authenticated reads of `pharmacy_inventory` and pharmacy profiles in `users`.
- Confirmation requires the existing inventory-owner update permission for `stock`, `lastConfirmedPickupId`, and `updatedAt` on `pharmacy_inventory`.
- Before deploying, verify there are no broader overlapping rules granting unintended access to `pickup_reservations` documents.

---

## Application Routes

| Role | Route | Component |
| :--- | :--- | :--- |
| Public | `/` | `LandingPage` |
| Public | `/login`, `/signup` | `Login` |
| Authenticated | `/verify-email`, `/select-role` | `EmailVerification`, `RoleSelection` |
| Patient (`user`) | `/home` | `UserHome` |
| Patient (`user`) | `/search-medicines` | `UserFindMedicine` |
| Patient (`user`) | `/my-pickups` | `PickupReservations` |
| Patient (`user`) | `/book-appointment/:clinicId` | `ClinicBooking` |
| Clinic (`clinic`) | `/doctor-dashboard` | `ClinicHome` |
| Clinic (`clinic`) | `/doctor-dashboard/appointments` | `ClinicAppointments` |
| Clinic (`clinic`) | `/doctor-dashboard/settings` | `ClinicSettings` |
| Pharmacy (`pharmacy`) | `/pharmacy-dashboard` | `PharmacyHome` |
| Pharmacy (`pharmacy`) | `/pharmacy/inventory` | `PharmacyInventory` |
| Pharmacy (`pharmacy`) | `/pharmacy/pickups` | `PickupReservations` |
| Pharmacy (`pharmacy`) | `/pharmacy/profile` | `PharmacyProfile` |
| Pharmacy (`pharmacy`) | `/inventory-scanner` | `InventoryScanner` |

---

## Project Structure

```text
NearCare-SEPM-Project/
├── firebase/
│   └── pickup-reservations.rules        # Firestore rules for transactional pickup reservations
├── frontend/
│   ├── public/
│   │   ├── icon-192.png                 # PWA app icon (192x192)
│   │   └── icon-512.png                 # PWA app icon (512x512)
│   ├── src/
│   │   ├── components/
│   │   │   ├── LandingPage.jsx          # Animated landing page & role-aware redirect
│   │   │   ├── Login.jsx                # Google Sign-In flow
│   │   │   ├── EmailVerification.jsx    # Passwordless email link completion
│   │   │   ├── RoleSelection.jsx        # First-time role & location onboarding
│   │   │   ├── ProtectedRoute.jsx       # Role-based route guards
│   │   │   ├── Navbar.jsx               # Navigation bar
│   │   │   ├── UserHome.jsx             # Patient dashboard & emergency banner
│   │   │   ├── UserFindMedicine.jsx     # Medicine/clinic search & map view
│   │   │   ├── PickupRequestForm.jsx    # Medicine pickup request form
│   │   │   ├── PickupReservations.jsx   # Patient & pharmacy pickup tracking
│   │   │   ├── ClinicBooking.jsx        # Token booking for clinics
│   │   │   ├── ClinicHome.jsx           # Doctor live queue dashboard
│   │   │   ├── ClinicAppointments.jsx   # Real-time clinic appointment timeline
│   │   │   ├── ClinicSettings.jsx       # Clinic schedule, fee & location settings
│   │   │   ├── PharmacyHome.jsx         # Pharmacy dashboard & stock metrics
│   │   │   ├── PharmacyInventory.jsx    # Real-time inventory management
│   │   │   ├── PharmacyProfile.jsx      # Store profile & Leaflet map pin setup
│   │   │   ├── InventoryScanner.jsx     # AI shelf scanner with image compression
│   │   │   └── OSMMapView.jsx           # Leaflet map & OSRM driving/walking routing
│   │   ├── context/
│   │   │   ├── AuthContext.jsx          # Firebase auth & Firestore role state
│   │   │   └── LocationContext.jsx      # High-accuracy geolocation provider
│   │   ├── services/
│   │   │   ├── aiService.js             # Gemini Vision API integration
│   │   │   ├── offlineSearch.js         # localStorage recent search cache & emergency numbers
│   │   │   └── pickupReservations.js    # Firestore transaction logic for pickups
│   │   ├── App.jsx                      # Route configuration
│   │   ├── firebaseConfig.js            # Firebase initialization
│   │   ├── main.jsx                     # App bootstrap & offline/env guard
│   │   ├── OfflineAccess.jsx            # Offline fallback UI
│   │   ├── offline.jsx                  # Entry point for offline.html
│   │   └── RoutingPreview.jsx           # Standalone routing demo
│   ├── index.html
│   ├── offline.html                     # PWA offline entry HTML
│   ├── routing-preview.html             # Routing preview entry HTML
│   ├── package.json
│   └── vite.config.js                   # Vite + Tailwind + VitePWA configuration
└── README.md
```

---

## Contributing

Contributions are welcome:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Commit your changes (`git commit -m "Add your feature"`).
4. Push to the branch (`git push origin feature/your-feature`).
5. Open a Pull Request.
