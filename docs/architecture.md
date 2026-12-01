# Smart Hospital Appointment & Queue Management System - System Architecture

## 1. Overview
The **Smart Hospital Appointment & Queue Management System** is an enterprise-grade digital healthcare platform engineered to eliminate physical queues in hospitals and government health centers. It empowers patients to authenticate securely using Google OAuth, generate an automated OPD token, view live consultation progress in their assigned ward, and receive a timely 10-minute early departure alert.

---

## 2. Architectural Blueprint

```
smart-hospital-system/
│
├── client/                               # Frontend Single-Page Application (React 19 + Vite 8)
│   ├── src/
│   │   ├── components/                   # Reusable UI & Healthcare Visual Elements
│   │   │   ├── Navbar.jsx                # Hospital Navigation, Emergency Hotline 108, Profile Chip
│   │   │   ├── Footer.jsx                # Clinical Departments, Accreditation & Safety
│   │   │   ├── HospitalBackground.jsx    # Hospital Photography & Medical Ambient Animation
│   │   │   ├── DoctorConsultationShowcase.jsx # Doctor-Patient Care Showcase & Impact Stats
│   │   │   ├── EkgMonitor.jsx            # Live Animated Telemetry ECG Monitor Wave
│   │   │   └── TrustBadges.jsx           # NABH, JCI, HIPAA, SSL Accreditation
│   │   ├── pages/
│   │   │   └── LoginPage.jsx             # Patient Google Authentication Portal
│   │   ├── dashboards/
│   │   │   ├── patient/                  # Patient Dashboard & Live OPD Queue Tracker
│   │   │   ├── doctor/                   # Doctor Clinical Desk (Extensible)
│   │   │   ├── admin/                    # Hospital Admin Panel (Extensible)
│   │   │   ├── laboratory/               # Diagnostics Lab Desk (Extensible)
│   │   │   └── pharmacy/                 # Digital Pharmacy Counter (Extensible)
│   │   ├── services/
│   │   │   ├── api.js                    # Fetch / HTTP Client with JWT interceptor
│   │   │   └── authService.js            # Authentication Service Layer
│   │   ├── hooks/
│   │   │   └── useAuth.jsx               # Auth Context Provider & Custom Hook
│   │   ├── routes/
│   │   │   └── AppRoutes.jsx             # Authenticated / Public Route Controller
│   │   ├── App.jsx                       # Top-Level Layout Composition
│   │   ├── main.jsx                      # App Mount & GoogleOAuthProvider
│   │   └── index.css                     # Hospital Theme & Animation Design System
│   ├── .env                              # VITE_GOOGLE_CLIENT_ID & VITE_API_BASE_URL
│   └── .env.example
│
├── server/                               # Backend RESTful API Server (Node.js + Express 5)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                     # Resilient MongoDB Mongoose Connection
│   │   │   └── google.js                 # Google OAuth2Client & ID Token Verifier
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js         # JWT Verification & Role-Based Authorization
│   │   │   └── errorHandler.js           # Centralized Healthcare Error Handling
│   │   ├── modules/
│   │   │   ├── auth/                     # Auth Controller, Routes, and Service
│   │   │   │   ├── auth.controller.js
│   │   │   │   ├── auth.routes.js
│   │   │   │   └── auth.service.js
│   │   │   └── patients/                 # Patient Schema & Dashboard Endpoints
│   │   │       ├── patient.model.js
│   │   │       └── patient.routes.js
│   │   └── server.js                     # Express App Initialization & Port Listener
│   ├── server.js                         # Root Entry Point
│   ├── .env                              # GOOGLE_CLIENT_ID & JWT Secrets
│   └── .env.example
│
├── docs/                                 # Engineering Documentation
│   ├── architecture.md
│   ├── database-design.md
│   ├── api-documentation.md
│   └── workflows.md
│
└── README.md
```

---

## 3. Patient Authentication Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant Browser as Patient Portal (React)
    participant Google as Google Identity Services
    participant API as Hospital Backend API
    participant DB as MongoDB Cluster

    Patient->>Browser: Clicks "Sign in with Google"
    Browser->>Google: Opens Google OAuth Consent Dialog
    Google-->>Patient: Prompts Account Selection
    Patient->>Google: Confirms Authentication
    Google-->>Browser: Returns Signed Google ID Token (JWT)
    Browser->>API: POST /api/auth/google { credential }
    API->>API: Verify ID Token Signature & Audience with OAuth2Client
    API->>DB: Query User by googleId or email
    alt Patient Exists
        API->>DB: Update lastLoginAt and profilePicture
    else New Patient
        API->>DB: Create User with auto-assigned MRN (MRN-2026-XXXX) & OPD Token
    end
    API->>API: Sign Hospital Session JWT (7-day validity)
    API-->>Browser: 200 OK { token, user }
    Browser->>Browser: Store token in localStorage
    Browser-->>Patient: Seamlessly navigate to Patient Live Queue Dashboard
```

---

## 4. Key Design Decisions (10-Year Staff Engineering Principles)
1. **Zero-Configuration Fallback & Resilient Development**:
   - `client/.env` and `server/.env` are formatted with `VITE_GOOGLE_CLIENT_ID=` and `GOOGLE_CLIENT_ID=` left empty as requested.
   - The app dynamically detects if the client ID is awaiting configuration, displaying a clean developer notice + an instant **"One-Click Demo Patient Login"** button so you can test end-to-end functionality right away.
2. **Medical Aesthetic & Background Realism**:
   - Incorporates authentic hospital imagery overlays, an animated SVG ECG telemetry monitor, clinical cyan/emerald palettes, and floating medical elements.
3. **HIPAA & Data Privacy Standards**:
   - Patient Medical Record Numbers (MRN) are generated deterministically.
   - Strict JWT expiration and Bearer token headers.
