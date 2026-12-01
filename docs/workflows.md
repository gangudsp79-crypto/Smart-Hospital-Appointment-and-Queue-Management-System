# Patient OPD Queue & End-to-End Clinical Workflows

## 1. Complete Multi-Actor Journey Map

```
[ Patient at Home / Mobile ]
         │
         ▼
[ Sign In with Google OAuth ]
         │
         ▼
[ Hospital Selection & Symptom Triage ]
         │
         ▼
[ Digital OPD Token Generated (e.g. C-25) ]
         │
         ▼
[ Predictive Queue Estimation Engine ]
   • Doctor advances queue: waitMinutes = patientsAhead * 5 mins
   • When waitMinutes <= 10 mins:
         │
         ▼
[ 🔔 10-Minute Prior Arrival Notification ]
   • Synthesized Web Audio API Medical Chime
   • Push Alert: "Token C-25 expected in ~8 mins. Please proceed to Room 204 lounge now!"
         │
         ▼
[ Doctor Consultation & Clinical Examination ]
   • Dr. Sarah Jenkins records Vitals (BP, Pulse, Temp, SpO2)
   • Records Diagnosis & Examination Findings
         │
         ├── Needs Diagnostic Lab Tests? ──┐
         │                                 │ (Yes)
         │ (No)                            ▼
         │                 [ Online Lab Order Transmitted ]
         │                    • Sent to Hematology, Radiology, etc.
         │                    • Lab Tech enters findings & normal ranges
         │                    • Report transmitted online back to Doctor
         │                                 │
         │                                 ▼
         │                 [ Doctor Reviews Lab Report Online ]
         │                                 │
         ├─────────────────────────────────┘
         │
         ▼
[ Electronic Prescription (E-Prescription) ]
   • Doctor prescribes tablets, dosage schedule (1-0-1), duration, and instructions
   • Transmitted directly to Central Hospital Pharmacy online
   • (Eliminates physical waiting queues in front of pharmacy counters!)
         │
         ▼
[ Hospital Pharmacy Preparation & Packaging ]
   • Pharmacist pulls tablets from inventory shelves
   • Completes packaging checklist & seals medication pack
   • Allocates dispensing counter (e.g., Counter 2 - Express Dispense)
         │
         ▼
========================================================================
🏁 PROJECT END POINT: "PRESCRIPTION READY FOR PICKUP" NOTIFICATION
========================================================================
   • Pharmacist dispatches real-time ready alert to patient:
     "Your prescribed medicines are packaged and ready for pickup at Counter 2.
      Please present Token #C-25 to collect your package without waiting in queue!"
         │
         ▼
[ Patient Medical Records & Strict Data Isolation ]
   • Patient collects tablets at Counter 2.
   • All consultation reports, diagnoses, lab findings, and printable
     digital pharmacy receipts are permanently stored in the Patient Portal.
   • Zero-Data-Leakage guarantee: Records partitioned strictly by patientId & MRN.
```
