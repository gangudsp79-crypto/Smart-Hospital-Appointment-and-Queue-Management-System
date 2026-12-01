# 🏥 Smart Hospital Appointment & Queue Management System

> **Eliminating Physical Queues in Hospitals with Digital OPD Tokens, Real-Time Telemetry, Online Diagnostic Lab Routing, E-Prescriptions, and Pharmacy Ready Pickup Notifications.**

[![React](https://img.shields.io/badge/Frontend-React_19_%2B_Vite_8-0284c7?style=flat-square&logo=react)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_%2B_Express_5-10b981?style=flat-square&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![OAuth 2.0](https://img.shields.io/badge/Auth-Google_OAuth_2.0-EA4335?style=flat-square&logo=google)](https://cloud.google.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)

---

## 🎯 Mission & Architectural Goals
Many patients in public and tertiary hospitals suffer through exhausting hours standing in overcrowded physical queues:
1. Long queues just to obtain an OPD token.
2. Crowded, noisy waiting lounges outside doctor consultation rooms.
3. Long waits at diagnostic lab counters holding paper requisition slips.
4. Exhausting lines at pharmacy counters waiting for tablets to be found and packaged.

This project, built with the rigor and clean architecture of a **10-year experienced healthcare systems developer**, completely eliminates physical queues through digital workflows:
- **Instant Google Authentication** & automatic Medical Record Number (MRN) assignment.
- **Symptom Triage & Doctor Matching** with real-time digital OPD tokens.
- **Predictive ETA Calculation & 10-Minute Prior Alert**: Web Audio API synthesized harmonic chime + push alert informs patients ~10 minutes before their turn so they only arrive at the waiting lounge when needed.
- **Doctor Clinical Examination**: Physician records vitals (BP, Pulse, Temp, SpO2), diagnoses, and clinical findings.
- **Online Diagnostic Lab Routing**: Doctor orders tests (CBC, CRP, Chest X-Ray, ECG, Lipid Panel) online; lab technicians enter quantitative results with normal reference ranges and return the completed report back to the doctor online.
- **Zero-Queue E-Prescription Dispatch**: Doctors prescribe tablets directly to the Central Hospital Pharmacy online as soon as consultation concludes.
- **Pharmacy Pre-Packaging & Ready Notification (OFFICIAL PROJECT END POINT)**: Pharmacy staff packages medications in advance and sends a real-time notification to the patient: *"Your prescription is ready for pickup at Counter 2 - Express Dispense!"*
- **Strict Multi-Tenant / Patient Data Isolation**: Zero cross-patient data leakage; all clinical records, lab findings, and prescriptions are strictly partitioned by `patientId` and `MRN`.

---

## 🏗️ Project Architecture

```
smart-hospital-system/
│
├── client/                               # Frontend SPA (React 19, Vite 8, Lucide)
│   ├── src/
│   │   ├── components/
│   │   │   ├── RoleSwitcherBar.jsx       # Multi-role switcher (Patient, Doctor, Lab, Pharmacy, Flow)
│   │   │   ├── NotificationDrawer.jsx    # Real-time patient alerts & chime test
│   │   │   ├── MedicalRecordsView.jsx    # Confidential patient health records & printable pass
│   │   │   ├── WorkflowVisualizer.jsx    # Live architectural telemetry pipeline
│   │   │   ├── doctor/DoctorOpdDesk.jsx  # Doctor consultation, lab ordering, e-prescription
│   │   │   ├── lab/LabTechnicianDesk.jsx # Diagnostic lab queue & result transmission
│   │   │   ├── pharmacy/PharmacyDesk.jsx # Pharmacy packaging & ready notification (END POINT)
│   │   │   ├── HospitalSelector.jsx      # GPS geolocation & nearby hospital finder
│   │   │   ├── SymptomDoctorMatcher.jsx  # Clinical symptom matcher
│   │   │   └── DigitalOpdTicket.jsx      # Printable OPD Pass with QR & barcode
│   │   ├── dashboards/patient/           # PatientDashboard.jsx (Live Queue, Stepper, 10-Min Alert)
│   │   ├── services/                     # clinicalService.js, authService.js, etc.
│   │   ├── utils/audioAlert.js           # Web Audio API synthesized hospital chime
│   │   └── routes/AppRoutes.jsx          # Role-based multi-terminal routing
│   └── package.json
│
├── server/                               # Backend API (Express 5, Mongoose, Google OAuth)
│   ├── src/
│   │   ├── modules/auth/                 # auth.service.js, controller, routes
│   │   ├── modules/patients/             # patient.model.js, patient.routes.js
│   │   ├── modules/hospitals/            # hospital.model.js, service, controller, routes
│   │   ├── modules/doctors/              # doctor.model.js, symptomMatcher, controller, routes
│   │   ├── modules/appointments/         # appointment.model.js, queue engine, service, controller
│   │   ├── modules/labs/                 # labOrder.model.js, lab.service.js, controller, routes
│   │   ├── modules/pharmacy/             # prescription.model.js, pharmacy.service.js, controller, routes
│   │   └── modules/notifications/        # notification.model.js, notification.service.js
│   └── package.json
│
├── docs/                                 # Technical Specifications
│   ├── architecture.md
│   ├── database-design.md
│   ├── api-documentation.md
│   └── workflows.md
│
├── Learning file.txt                     # Detailed educational execution guide & architectural flow
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
Server runs on: **`http://localhost:5000`**

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
Client runs on: **`http://localhost:5173`**

### 3. Test the Complete Multi-Role Workflow
1. Click **"One-Click Demo Patient Login"** to enter the portal as Robert Evans.
2. In the top navigation bar, use the **Hospital Role Switcher**:
   - 👤 **Patient Portal**: Observe your active token (e.g. C-24), dynamic wait times, and 10-minute prior alert.
   - 🩺 **Doctor OPD Desk**: Click **"Call Next Token"** to advance the queue (triggers the 10-min arrival alert for queued patients!), record clinical diagnosis, order diagnostic lab tests, or write an E-Prescription.
   - 🔬 **Diagnostic Lab Desk**: Receive the online lab requisition, enter test findings (or click *Load Analyzer Baseline*), and transmit the report back online to the doctor.
   - 💊 **Hospital Pharmacy Desk**: View the incoming e-prescription online, check off packaged tablets, assign Counter 2, and click **"Notify Patient: Tablets Ready for Pickup"** (The official project end point!).
   - 🗺️ **System Flow Visualizer**: View the live telemetry map illustrating how data flows between actors with zero data cross-contamination.
   - Back in **Patient Portal**: Open the **"My Health Records & Prescriptions"** tab to view your doctor notes, lab findings, and printable official prescription receipt.

## Free deployment (Vercel + MongoDB Atlas)

The project is configured for Vercel Hobby hosting: Vercel serves the React
frontend and routes `/api/*` requests to the Express serverless function. The
API connects to MongoDB Atlas, which offers a free shared database tier subject
to its current limits.

1. Import this GitHub repository into Vercel and keep the repository root as
   the project root. Build, install, and output settings are in `vercel.json`.
2. In Vercel project settings, add these environment variables for the
   Production environment (and Preview if you use preview deployments):
   - `MONGO_URI`: the MongoDB Atlas connection URI.
   - `JWT_SECRET`: a randomly generated, private signing secret.
   - `GOOGLE_CLIENT_ID`: the Google OAuth web client ID used by the API.
   - `VITE_GOOGLE_CLIENT_ID`: the same client ID for the frontend build.
   - `NODE_ENV`: `production`.
3. Configure MongoDB Atlas network access so Vercel can connect. Serverless
   deployments may require allowing connections from changing IP addresses;
   use a dedicated database user with a strong password and minimum privileges.
4. Add the deployed `https://<your-project>.vercel.app` origin to the Google
   OAuth client's authorized JavaScript origins, then redeploy.
5. Verify `/api/health`, Google sign-in, and the patient, doctor, lab, and
   pharmacy workflows.

Never commit production credentials or use real patient information in this
demo. Free-tier services have usage and availability limits and are not a
substitute for a compliant production healthcare deployment.
