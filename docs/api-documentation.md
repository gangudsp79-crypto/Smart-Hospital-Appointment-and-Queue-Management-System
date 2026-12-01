# Smart Hospital REST API Documentation

Base URL: `http://localhost:5000/api`

---

## 1. Authentication Endpoints

### `POST /auth/google`
Authenticates a patient using a Google Identity Services credential token (JWT).
- **Request Body**: `{ "credential": "<GOOGLE_ID_TOKEN_JWT>" }`
- **Response `200 OK`**: `{ success: true, token, user }`

### `POST /auth/demo`
One-click demo patient login for immediate testing & evaluation.
- **Response `200 OK`**: Complete verified patient profile with active queue token and signed JWT.

---

## 2. Patient Services & Isolated Records Endpoints

### `GET /patient/dashboard`
Fetches patient live queue position, 10-minute arrival alert status, attending physician, and hospital notices.
- **Headers**: `Authorization: Bearer <TOKEN>`
- **Response `200 OK`**: `{ success: true, patient, appointments, queueAlert, notifications, unreadNotificationsCount }`

### `GET /patient/medical-records` (STRICT DATA ISOLATION)
Retrieves the consolidated clinical health bundle strictly for the authenticated patient. Zero data leakage.
- **Headers**: `Authorization: Bearer <TOKEN>`
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "patientMRN": "MRN-2026-772819",
    "records": {
      "consultations": [...],
      "labOrders": [...],
      "prescriptions": [...]
    }
  }
  ```

### `GET /patient/notifications`
Returns in-app notifications stream (10-minute alerts, lab updates, pharmacy ready alerts).
- **Headers**: `Authorization: Bearer <TOKEN>`

---

## 3. Doctor Consultation & OPD Queue Endpoints

### `GET /appointments/doctor-queue/:doctorId`
Retrieves live patient queue for attending doctor.

### `POST /appointments/doctor-queue/:doctorId/advance`
Doctor calls next token in room. Automatically recalculates estimated wait times for all queued patients and triggers **10-Minute Prior Alert Notifications** for any patient where `ETA <= 10 mins`.
- **Response `200 OK`**: `{ success: true, currentTokenInRoom, updatedPatientsCount, callingSoonTokens }`

### `POST /appointments/:id/consultation`
Doctor submits patient clinical examination report.
- **Request Body**:
  ```json
  {
    "diagnosis": "Acute Angina Pectoris",
    "clinicalNotes": "Chest pain workup, cardiac vitals stable",
    "vitalSigns": { "bp": "125/82", "pulse": "78", "temp": "98.6", "spo2": "99" }
  }
  ```

---

## 4. Online Diagnostic Laboratory Endpoints

### `POST /labs/order`
Doctor orders diagnostic tests online and routes directly to respective laboratory department.
- **Request Body**:
  ```json
  {
    "appointmentId": "apt_123",
    "labDepartment": "Hematology & Pathology",
    "tests": ["Complete Blood Count (CBC)", "C-Reactive Protein (CRP)"],
    "urgency": "STAT_URGENT",
    "clinicalIndication": "Ischemia evaluation"
  }
  ```

### `GET /labs/pending?department=...`
Laboratory technician retrieves incoming online test requests.

### `POST /labs/:id/results`
Lab technician enters observed test findings and normal reference ranges, and **transmits report back online to the originating doctor**.
- **Request Body**:
  ```json
  {
    "technicianRemarks": "Automated blood analyzer controls verified.",
    "testResults": [
      { "testName": "Complete Blood Count (CBC)", "resultValue": "Hb: 14.2 g/dL, WBC: 7,800", "isAbnormal": false }
    ]
  }
  ```

---

## 5. Hospital Pharmacy & Zero-Queue Dispensing Endpoints

### `POST /pharmacy/prescribe`
Doctor creates digital E-Prescription with tablet names, dosage schedule, and instructions, transmitting directly to the pharmacy online.
- **Request Body**:
  ```json
  {
    "appointmentId": "apt_123",
    "diagnosisSummary": "Angina with Hyperlipidemia",
    "medicines": [
      {
        "medicineName": "Atorvastatin (Lipitor 20mg)",
        "strength": "20 mg",
        "dosageSchedule": "0-0-1 (At bedtime)",
        "durationDays": "30 Days",
        "instructions": "Take with water."
      }
    ]
  }
  ```

### `GET /pharmacy/queue`
Pharmacy staff retrieves online incoming prescriptions to begin pre-packaging.

### `POST /pharmacy/:id/prepare`
Marks prescription packaging as started (`PREPARING`).

### `POST /pharmacy/:id/ready` (*** OFFICIAL PROJECT END POINT ***)
Pharmacist finishes packaging tablets, selects dispensing counter (e.g. Counter 2), and **dispatches real-time pickup notification to the patient**.
- **Request Body**: `{ "counterNumber": "Counter 2 - Express Dispense" }`
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "message": "Prescription is READY! Real-time pickup notification sent to patient. (Project End Point Reached)",
    "data": { "status": "READY_FOR_PICKUP", "pharmacyCounter": "Counter 2 - Express Dispense" }
  }
  ```

### `POST /pharmacy/:id/dispense`
Marks medications handed over to patient, completing the consultation cycle.
