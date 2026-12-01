/**
 * ==============================================================================
 * HOSPITAL SERVICE LAYER (MYSURU HEALTHCARE NETWORK)
 * ==============================================================================
 * Purpose: Business logic for Mysuru hospital discovery, 5-floor architectural
 * blueprint layout, proximity calculation (Haversine), and search filtering.
 * 
 * Featured Hospitals in Mysuru:
 * 1. Apollo BGS Hospital (Kuvempunagar)
 * 2. Narayana Multispeciality Hospital (Devanur / R.S. Naidu Nagar)
 * 3. Manipal Hospital (Bannimantapa)
 */

const mongoose = require("mongoose");
const Hospital = require("./hospital.model");

// Pre-configured 3 Mysuru Hospitals with 5-Floor Blueprints & 10 Rooms per Floor
const DEFAULT_HOSPITALS = [
    {
        _id: "hosp_apollo_mysuru",
        name: "Apollo BGS Hospital, Mysuru",
        code: "APOLLO-MYS",
        tagline: "NABH & JCI Accredited Super-Specialty Healthcare & 24/7 Trauma Care Center",
        city: "Kuvempunagar, Mysuru",
        address: "Adhichunchanagiri Road, Kuvempunagar, Mysuru, Karnataka 570023",
        coordinates: { lat: 12.2965, lng: 76.6268 },
        phone: "+91 821 256 8888",
        emergencyPhone: "1066 / 108",
        rating: 4.9,
        totalReviews: 1840,
        emergencyBedsAvailable: 28,
        departments: [
            "Obstetrics & Gynecology",
            "Dermatology",
            "General Medicine",
            "Cardiology",
            "Gastroenterology & Hepatology",
            "Nephrology",
            "Emergency & Trauma"
        ],
        imageUrl: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=800&q=80",
        averageWaitTimeMin: 10,
        isActive: true,
        blueprint: {
            wing: "Block A - Apollo Dhanvantari Wing",
            floorsCount: 5,
            floors: [
                {
                    floorNumber: 1,
                    floorName: "1st Floor - Women's Health & Obstetrics/Gynecology",
                    department: "Obstetrics & Gynecology",
                    description: "Dedicated maternal health, high-risk pregnancy care, fetal diagnostics, and women's wellness treatments.",
                    colorTheme: "rose",
                    rooms: [
                        { roomNumber: "A-101", roomName: "Dr. Anitha Ramesh - Senior OB/GYN Consultation Desk", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_apollo_anitha", doctorName: "Dr. Anitha Ramesh" },
                        { roomNumber: "A-102", roomName: "Emergency Labor & Obstetric Triage Bay", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "A-103", roomName: "4D Antenatal Ultrasound & Diagnostic Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-104", roomName: "Well-Woman & Preventive Gynecology Chamber", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "A-105", roomName: "Fetal Non-Stress Test (NST) & CTG Monitoring Unit", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-106", roomName: "Postnatal Care & Lactation Support Desk", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "A-107", roomName: "Daycare Colposcopy & Minor Gynecology OT", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-108", roomName: "Floor 1 Central Nursing & Patient Counseling Station", roomType: "NURSING_STATION" },
                        { roomNumber: "A-109", roomName: "Maternal Hormone & Rapid Blood Sample Counter", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-110", roomName: "Maternity Day Recovery & Patient Rest Bay", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 2,
                    floorName: "2nd Floor - Dermatology & Skin Clinic",
                    department: "Dermatology",
                    description: "Advanced clinical diagnosis and treatment for skin diseases, rashes, eczema, psoriasis, acne, and allergies.",
                    colorTheme: "amber",
                    rooms: [
                        { roomNumber: "A-201", roomName: "Dr. Mahesh Kumar - Senior Dermatologist OPD Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_apollo_mahesh", doctorName: "Dr. Mahesh Kumar" },
                        { roomNumber: "A-202", roomName: "Skin Allergy Patch Testing & Immunology Desk", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-203", roomName: "Targeted Phototherapy & Laser Procedure Suite", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-204", roomName: "Clinical Cosmetology & Acne Specialist Chamber", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "A-205", roomName: "Minor Skin Biopsy & Dermatosurgery Suite", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-206", roomName: "Trichology & Scalp Micro-Analysis Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-207", roomName: "Cryocautery & Radiofrequency Wart Removal Unit", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-208", roomName: "Dermatology Nursing Station & Sterile Dressing Desk", roomType: "NURSING_STATION" },
                        { roomNumber: "A-209", roomName: "Digital Dermoscopy & Fungal Culture Testing Bay", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-210", roomName: "Post-Laser & Dermatology Observation Lounge", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 3,
                    floorName: "3rd Floor - General Medicine & Family Healthcare",
                    department: "General Medicine",
                    description: "Primary medical care for seasonal flu, viral fever, cold, persistent cough, diabetes, and routine health checkups.",
                    colorTheme: "emerald",
                    rooms: [
                        { roomNumber: "A-301", roomName: "Dr. Rajesh Gowda - Chief Physician OPD Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_apollo_rajesh", doctorName: "Dr. Rajesh Gowda" },
                        { roomNumber: "A-302", roomName: "Internal Medicine & Diabetes Clinic Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "A-303", roomName: "Rapid Fever & Acute Infection Triage Counter", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-304", roomName: "General OPD Medical Examination Chamber 3", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "A-305", roomName: "Nebulization Therapy & Vitals Monitoring Unit", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-306", roomName: "Short-Stay Isolation Ward for Communicable Fever", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "A-307", roomName: "Preventive Health Checkup & Lifestyle Counseling Desk", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-308", roomName: "Floor 3 Central Nursing Station & Triage Control", roomType: "NURSING_STATION" },
                        { roomNumber: "A-309", roomName: "Rapid OPD Blood & Urine Phlebotomy Counter", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-310", roomName: "Daycare IV Fluid Hydration & Recovery Bay", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 4,
                    floorName: "4th Floor - Super-Specialty Organ Care (Heart, Liver, Kidney)",
                    department: "Cardiology",
                    description: "Tertiary organ care center for acute & chronic heart diseases, liver & digestive disorders, and kidney care.",
                    colorTheme: "blue",
                    rooms: [
                        { roomNumber: "A-401", roomName: "Dr. Pradeep Swamy - Chief Cardiologist Consultation (Heart)", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_apollo_pradeep", doctorName: "Dr. Pradeep Swamy" },
                        { roomNumber: "A-402", roomName: "Liver & Gastroenterology Specialist Consultation Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "A-403", roomName: "Nephrology & Renal Transplant Consultation Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "A-404", roomName: "Pulmonary Function Testing (PFT) & Chest Care Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-405", roomName: "Non-Invasive Cardiac Diagnostics (ECHO, TMT, Holter)", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-406", roomName: "Apollo Hemodialysis Daycare Unit (Beds 1-4)", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-407", roomName: "Video Endoscopy & Fibroscan Diagnostic Suite", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-408", roomName: "High-Acuity Floor Nursing Station & Crash Cart Desk", roomType: "NURSING_STATION" },
                        { roomNumber: "A-409", roomName: "Cardiac & Organ Step-Down High-Dependency Bay (HDU)", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "A-410", roomName: "Multi-Organ Transplant & Patient Counseling Chamber", roomType: "PROCEDURE_ROOM" }
                    ]
                },
                {
                    floorNumber: 5,
                    floorName: "5th Floor - Emergency, Trauma & Critical Care",
                    department: "Emergency & Trauma",
                    description: "24/7 Red-Code trauma center for severe road accidents, poly-trauma injuries, acute shock, and critical resuscitation.",
                    colorTheme: "red",
                    rooms: [
                        { roomNumber: "A-501", roomName: "Dr. Kiran Somayaji - Emergency & Trauma Lead Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_apollo_kiran", doctorName: "Dr. Kiran Somayaji" },
                        { roomNumber: "A-502", roomName: "Level-1 Red Code Resuscitation Bays 1 & 2", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "A-503", roomName: "Advanced Cardiac & Trauma Life Support Crash Unit", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "A-504", roomName: "Emergency Minor OT & Polytrauma Suturing Bay", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "A-505", roomName: "24/7 Mobile FAST Ultrasound & Emergency X-Ray Suite", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-506", roomName: "Acute Stroke & Chest Pain Fast-Track Bay", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "A-507", roomName: "STAT Emergency Arterial Blood Gas (ABG) Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "A-508", roomName: "Central Trauma Command Station & Ambulance Dispatch", roomType: "NURSING_STATION" },
                        { roomNumber: "A-509", roomName: "Acute Stabilization & Triage Observation Bay", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "A-510", roomName: "Dedicated Critical Care Air-Lock Transit Corridor to ICU", roomType: "PROCEDURE_ROOM" }
                    ]
                }
            ]
        }
    },
    {
        _id: "hosp_narayana_mysuru",
        name: "Narayana Multispeciality Hospital, Mysuru",
        code: "NARAYANA-MYS",
        tagline: "Affordable High-Quality Cardiac Care & Multi-Specialty Healthcare Excellence",
        city: "Devanur / R.S. Naidu Nagar, Mysuru",
        address: "CAH/1, 3rd Phase, Devanur, R.S. Naidu Nagar, Mysuru, Karnataka 570019",
        coordinates: { lat: 12.3385, lng: 76.6710 },
        phone: "+91 821 712 2222",
        emergencyPhone: "080 6750 6890 / 108",
        rating: 4.8,
        totalReviews: 1520,
        emergencyBedsAvailable: 22,
        departments: [
            "Obstetrics & Gynecology",
            "Dermatology",
            "General Medicine",
            "Cardiology",
            "Gastroenterology & Hepatology",
            "Nephrology",
            "Emergency & Trauma"
        ],
        imageUrl: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80",
        averageWaitTimeMin: 8,
        isActive: true,
        blueprint: {
            wing: "Block N - Narayana Care Pavilion",
            floorsCount: 5,
            floors: [
                {
                    floorNumber: 1,
                    floorName: "1st Floor - Women's Health & Obstetrics/Gynecology",
                    department: "Obstetrics & Gynecology",
                    description: "Comprehensive prenatal care, antenatal screening, normal and cesarean delivery suites, and gynecological treatment.",
                    colorTheme: "rose",
                    rooms: [
                        { roomNumber: "N-101", roomName: "Dr. Deepa Shashidhar - Senior OB/GYN Consultation Desk", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_narayana_deepa", doctorName: "Dr. Deepa Shashidhar" },
                        { roomNumber: "N-102", roomName: "Narayana Maternity Triage & Delivery Ward", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "N-103", roomName: "Prenatal Ultrasound & Doppler Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-104", roomName: "Consultant Gynecologist & Well-Woman Clinic", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "N-105", roomName: "Cardiotocography (CTG) & Fetal Monitoring Desk", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-106", roomName: "Postpartum Counseling & Kangaroo Care Center", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "N-107", roomName: "Minor Gynecological Procedure Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-108", roomName: "Floor 1 Central Nursing Station", roomType: "NURSING_STATION" },
                        { roomNumber: "N-109", roomName: "Maternal Blood & Urine Diagnostic Collection Point", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-110", roomName: "Maternity Daycare Observation Ward", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 2,
                    floorName: "2nd Floor - Dermatology & Skin Clinic",
                    department: "Dermatology",
                    description: "Targeted diagnosis and phototherapy for chronic skin conditions, dermatitis, skin infections, and cosmetic derma.",
                    colorTheme: "amber",
                    rooms: [
                        { roomNumber: "N-201", roomName: "Dr. Vinay Mohan - Consultant Dermatologist Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_narayana_vinay", doctorName: "Dr. Vinay Mohan" },
                        { roomNumber: "N-202", roomName: "Skin Prick & Environmental Allergy Testing Clinic", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-203", roomName: "Targeted Phototherapy & Narrowband UVB Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-204", roomName: "Pediatric & Clinical Dermatology Consultation Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "N-205", roomName: "Dermato-Surgery & Skin Lesion Removal Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-206", roomName: "Scalp & Nail Disease Evaluation Station", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-207", roomName: "Cryo-Spray Therapy Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-208", roomName: "Dermatology Sterile Dressing Bay", roomType: "NURSING_STATION" },
                        { roomNumber: "N-209", roomName: "Skin Scraping & Fungal Diagnostics Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-210", roomName: "Patient Recovery Lounge", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 3,
                    floorName: "3rd Floor - General Medicine & OPD",
                    department: "General Medicine",
                    description: "Outpatient department for viral fevers, seasonal infections, chronic diabetes, hypertension, and preventive checkups.",
                    colorTheme: "emerald",
                    rooms: [
                        { roomNumber: "N-301", roomName: "Dr. Suresh Nanjappa - Lead General Physician Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_narayana_suresh", doctorName: "Dr. Suresh Nanjappa" },
                        { roomNumber: "N-302", roomName: "Senior Consultant - Internal Medicine Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "N-303", roomName: "Rapid Viral Fever Assessment & Triage Desk", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-304", roomName: "General Medicine OPD Consultation Chamber 3", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "N-305", roomName: "Nebulization & Vitals Recording Station", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-306", roomName: "Seasonal Illness Short-Stay Unit", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "N-307", roomName: "Hypertension & Lifestyle Management Clinic", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-308", roomName: "Floor 3 Nursing Station", roomType: "NURSING_STATION" },
                        { roomNumber: "N-309", roomName: "Phlebotomy Sample Collection Counter", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-310", roomName: "Daycare IV Fluid Administration Bay", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 4,
                    floorName: "4th Floor - Super-Specialty Organ Care (Heart, Liver, Kidney)",
                    department: "Cardiology",
                    description: "Advanced cardiac intervention, non-invasive cardiology, nephrology dialysis unit, and gastrointestinal medicine.",
                    colorTheme: "blue",
                    rooms: [
                        { roomNumber: "N-401", roomName: "Dr. Keshav Murthy - Chief Interventional Cardiologist (Heart)", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_narayana_keshav", doctorName: "Dr. Keshav Murthy" },
                        { roomNumber: "N-402", roomName: "Consultant Gastroenterologist - Liver Specialist Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "N-403", roomName: "Senior Nephrologist - Kidney Care Consultation", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "N-404", roomName: "Chest Physician & Asthma Care Clinic", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-405", roomName: "2D-Echocardiography & Treadmill Test (TMT) Desk", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-406", roomName: "Narayana Hemodialysis Ward (6 Dialysis Stations)", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-407", roomName: "Upper GI Endoscopy Procedure Suite", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-408", roomName: "Critical Organ Floor Nursing Desk", roomType: "NURSING_STATION" },
                        { roomNumber: "N-409", roomName: "High-Dependency Unit Step-Down Bay", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "N-410", roomName: "Pre-Dialysis & Cardiac Rehab Counseling Room", roomType: "PROCEDURE_ROOM" }
                    ]
                },
                {
                    floorNumber: 5,
                    floorName: "5th Floor - Emergency, Trauma & Critical Care",
                    department: "Emergency & Trauma",
                    description: "Emergency trauma response, accident victim stabilization, multi-bed acute resuscitation, and STAT diagnostic lab.",
                    colorTheme: "red",
                    rooms: [
                        { roomNumber: "N-501", roomName: "Dr. Arun Kumar - Emergency Trauma In-Charge Desk", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_narayana_arun", doctorName: "Dr. Arun Kumar" },
                        { roomNumber: "N-502", roomName: "Resuscitation Room (Red Priority Beds 1 & 2)", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "N-503", roomName: "CPR & Advanced Life Support Bay", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "N-504", roomName: "Trauma Suturing & Plaster Application Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "N-505", roomName: "Emergency Digital Radiography Suite", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-506", roomName: "Acute Coronary Care & Rapid Stroke Bay", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "N-507", roomName: "Point-of-Care Blood Gas & Cardiac Enzymes Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "N-508", roomName: "Central Emergency Nursing Station & Ambulance Dispatch", roomType: "NURSING_STATION" },
                        { roomNumber: "N-509", roomName: "Triage Holding & Observation Area", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "N-510", roomName: "ICU Transfer Air-Lock & Crash Elevator Access", roomType: "PROCEDURE_ROOM" }
                    ]
                }
            ]
        }
    },
    {
        _id: "hosp_manipal_mysuru",
        name: "Manipal Hospital, Mysuru",
        code: "MANIPAL-MYS",
        tagline: "Leading Quaternary Healthcare & Multi-Organ Center with Clinical Excellence",
        city: "Bannimantapa, Mysuru",
        address: "Bangalore-Mysore Ring Road Junction, Bannimantapa 'A' Layout, Mysuru, Karnataka 570015",
        coordinates: { lat: 12.3364, lng: 76.6495 },
        phone: "+91 821 245 6666",
        emergencyPhone: "0821 245 6100 / 108",
        rating: 4.85,
        totalReviews: 1680,
        emergencyBedsAvailable: 26,
        departments: [
            "Obstetrics & Gynecology",
            "Dermatology",
            "General Medicine",
            "Cardiology",
            "Gastroenterology & Hepatology",
            "Nephrology",
            "Emergency & Trauma"
        ],
        imageUrl: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80",
        averageWaitTimeMin: 12,
        isActive: true,
        blueprint: {
            wing: "Block M - Manipal Platinum Tower",
            floorsCount: 5,
            floors: [
                {
                    floorNumber: 1,
                    floorName: "1st Floor - Women's Health & Obstetrics/Gynecology",
                    department: "Obstetrics & Gynecology",
                    description: "Quaternary maternal-fetal medicine, comprehensive labor-delivery suites, prenatal genetic scans, and fertility clinic.",
                    colorTheme: "rose",
                    rooms: [
                        { roomNumber: "M-101", roomName: "Dr. Sunitha Venugopal - Lead Obstetrician & Fetal Medicine Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_manipal_sunitha", doctorName: "Dr. Sunitha Venugopal" },
                        { roomNumber: "M-102", roomName: "Manipal Labor Delivery Recovery (LDR) Suite", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "M-103", roomName: "Advanced Fetal Ultrasound & Anomaly Scan Room", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-104", roomName: "Consultant Gynecologist & Laparoscopic Surgeon Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "M-105", roomName: "Antenatal Non-Stress Testing (NST) Bay", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-106", roomName: "Lactation Consultation & New Mother Wellness Center", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "M-107", roomName: "Daycare Hysteroscopy & Minor Procedure Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-108", roomName: "Floor 1 Nursing Command Station", roomType: "NURSING_STATION" },
                        { roomNumber: "M-109", roomName: "Women's Specialized Diagnostic Phlebotomy Desk", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-110", roomName: "Maternity Day Observation Lounge", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 2,
                    floorName: "2nd Floor - Dermatology & Skin Clinic",
                    department: "Dermatology",
                    description: "Expert dermato-oncology, laser aesthetics, psoriasis biologicals, hair-fall restoration, and allergy management.",
                    colorTheme: "amber",
                    rooms: [
                        { roomNumber: "M-201", roomName: "Dr. Gururaj Rao - Senior Dermatologist OPD Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_manipal_gururaj", doctorName: "Dr. Gururaj Rao" },
                        { roomNumber: "M-202", roomName: "Skin Prick & Environmental Allergy Testing Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-203", roomName: "Medical Laser & Phototherapy Center", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-204", roomName: "Specialist Dermatologist - Psoriasis & Acne Clinic", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "M-205", roomName: "Minor Dermatosurgery & Mole Removal Suite", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-206", roomName: "Digital Trichoscopy & Scalp Health Bay", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-207", roomName: "Cryocautery & Electrosurgery Room", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-208", roomName: "Dermatology Sterile Dressing Bay", roomType: "NURSING_STATION" },
                        { roomNumber: "M-209", roomName: "Skin Histopathology & Fungus Culture Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-210", roomName: "Post-Laser Recovery Suite", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 3,
                    floorName: "3rd Floor - General Medicine & OPD",
                    department: "General Medicine",
                    description: "Comprehensive internal medicine, infectious disease triage, geriatric health, and lifestyle disease management.",
                    colorTheme: "emerald",
                    rooms: [
                        { roomNumber: "M-301", roomName: "Dr. Jagadish Urs - Lead Consultant Internal Medicine Consultation", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_manipal_jagadish", doctorName: "Dr. Jagadish Urs" },
                        { roomNumber: "M-302", roomName: "Senior Consultant - General Physician & Geriatrics Desk", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "M-303", roomName: "Fever & Seasonal Flu Rapid Screening Desk", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-304", roomName: "General OPD Examination Chamber 3", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "M-305", roomName: "Vitals Screening & Aerosol Therapy Station", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-306", roomName: "Short-Stay Viral Illness Observation Ward", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "M-307", roomName: "Preventive Health & Diabetic Foot Clinic", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-308", roomName: "Floor 3 Central Nursing Station", roomType: "NURSING_STATION" },
                        { roomNumber: "M-309", roomName: "Fast-Track Phlebotomy & Sample Dispatch", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-310", roomName: "Daycare Rehydration & Medication Bay", roomType: "OBSERVATION_BAY" }
                    ]
                },
                {
                    floorNumber: 4,
                    floorName: "4th Floor - Super-Specialty Organ Care (Heart, Liver, Kidney)",
                    department: "Cardiology",
                    description: "Dedicated cardiovascular center, advanced hepatology & liver ICU, and multi-bed nephrology dialysis pavilion.",
                    colorTheme: "blue",
                    rooms: [
                        { roomNumber: "M-401", roomName: "Dr. Srikanth K - Chief Interventional Cardiologist (Heart)", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_manipal_srikanth", doctorName: "Dr. Srikanth K" },
                        { roomNumber: "M-402", roomName: "Senior Hepatologist & GI Endoscopist Consultation (Liver)", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "M-403", roomName: "Chief Nephrologist & Transplant Physician Desk (Kidney)", roomType: "DOCTOR_CONSULTATION" },
                        { roomNumber: "M-404", roomName: "Pulmonology & Sleep Apnea Clinic", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-405", roomName: "Cardiac Non-Invasive Diagnostics (ECHO/TMT/ECG)", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-406", roomName: "Manipal Advanced Dialysis Pavilion", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-407", roomName: "Therapeutic Endoscopy & Liver Care Suite", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-408", roomName: "Super-Specialty Organ Nursing Desk", roomType: "NURSING_STATION" },
                        { roomNumber: "M-409", roomName: "High-Dependency Step-Down Unit", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "M-410", roomName: "Renal & Cardiac Transplant Counseling Desk", roomType: "PROCEDURE_ROOM" }
                    ]
                },
                {
                    floorNumber: 5,
                    floorName: "5th Floor - Emergency, Trauma & Critical Care",
                    department: "Emergency & Trauma",
                    description: "Round-the-clock level-1 trauma resuscitation, polytrauma acute care, emergency airway suite, and ICU integration.",
                    colorTheme: "red",
                    rooms: [
                        { roomNumber: "M-501", roomName: "Dr. Bharath Simha - Director Emergency & Critical Care Desk", roomType: "DOCTOR_CONSULTATION", doctorId: "doc_manipal_bharath", doctorName: "Dr. Bharath Simha" },
                        { roomNumber: "M-502", roomName: "Level-1 Resuscitation Bay (Red Alert Beds 1-3)", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "M-503", roomName: "Critical Airway & Advanced Life Support Suite", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "M-504", roomName: "Emergency Operative Procedure & Suture Bay", roomType: "PROCEDURE_ROOM" },
                        { roomNumber: "M-505", roomName: "Emergency Portable CT & FAST Ultrasound Room", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-506", roomName: "Rapid Stroke & STEMI Cardiac Intervention Bay", roomType: "EMERGENCY_WARD" },
                        { roomNumber: "M-507", roomName: "24/7 STAT Arterial Blood Gas & Cardiac Enzyme Lab", roomType: "DIAGNOSTIC_LAB" },
                        { roomNumber: "M-508", roomName: "Emergency Operations Command & Nursing Bay", roomType: "NURSING_STATION" },
                        { roomNumber: "M-509", roomName: "Acute Observation Holding Beds (1-8)", roomType: "OBSERVATION_BAY" },
                        { roomNumber: "M-510", roomName: "Dedicated ICU Elevator Corridor & Isolation Airlock", roomType: "PROCEDURE_ROOM" }
                    ]
                }
            ]
        }
    }
];

/**
 * Calculate Great-Circle Distance between two coordinates using Haversine formula
 */
function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    return Math.round(d * 10) / 10;
}

/**
 * Ensure MongoDB collection holds clean Mysuru dataset
 */
async function syncMysuruHospitals() {
    if (mongoose.connection.readyState !== 1) return;
    try {
        const existingLegacy = await Hospital.findOne({ code: { $in: ["APEX-CENTRAL", "METRO-HEART", "CITYLIFE-GEN"] } });
        const count = await Hospital.countDocuments();
        if (existingLegacy || count === 0) {
            console.log("[Hospital Service] Replacing legacy mock data with Mysuru hospitals...");
            await Hospital.deleteMany({});
            await Hospital.insertMany(DEFAULT_HOSPITALS);
            console.log("[Hospital Service] Seeded 3 Mysuru Hospitals with 5-floor blueprints successfully.");
        }
    } catch (err) {
        console.warn("[Hospital Service] Sync warning:", err.message);
    }
}

/**
 * Fetch hospitals with proximity sorting and optional search filters
 */
async function getNearbyHospitals({ lat, lng, city, search, department }) {
    const isMongoReady = mongoose.connection.readyState === 1;
    let hospitalsList = [];

    if (isMongoReady) {
        try {
            await syncMysuruHospitals();

            const query = { isActive: true };
            if (city && city !== "all") {
                query.city = { $regex: city, $options: "i" };
            }
            if (department) {
                query.departments = { $regex: department, $options: "i" };
            }

            hospitalsList = await Hospital.find(query).lean();
            if (hospitalsList.length === 0) {
                hospitalsList = [...DEFAULT_HOSPITALS];
            }
        } catch (dbErr) {
            console.warn("[Hospital Service] DB query fallback to memory:", dbErr.message);
            hospitalsList = [...DEFAULT_HOSPITALS];
        }
    } else {
        hospitalsList = [...DEFAULT_HOSPITALS];
    }

    // Filter by text search if provided
    if (search && search.trim()) {
        const term = search.trim().toLowerCase();
        hospitalsList = hospitalsList.filter(h =>
            h.name.toLowerCase().includes(term) ||
            h.city.toLowerCase().includes(term) ||
            h.address.toLowerCase().includes(term) ||
            h.departments.some(d => d.toLowerCase().includes(term))
        );
    }

    // Compute proximity distance
    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const hasCoordinates = !isNaN(userLat) && !isNaN(userLng);

    // Reference center of Mysuru: lat 12.2958, lng 76.6394
    const defaultMysuruLat = 12.2958;
    const defaultMysuruLng = 76.6394;

    const enrichedHospitals = hospitalsList.map((hospital) => {
        let distanceKm = null;
        if (hasCoordinates && hospital.coordinates) {
            distanceKm = calculateHaversineDistance(
                userLat,
                userLng,
                hospital.coordinates.lat,
                hospital.coordinates.lng
            );
        } else if (hospital.coordinates) {
            // Distance from center of Mysuru
            distanceKm = calculateHaversineDistance(
                defaultMysuruLat,
                defaultMysuruLng,
                hospital.coordinates.lat,
                hospital.coordinates.lng
            );
        } else {
            distanceKm = 2.4;
        }

        return {
            ...hospital,
            id: hospital._id ? hospital._id.toString() : hospital.code,
            distanceKm,
            distanceFormatted: `${distanceKm} km away`
        };
    });

    // Sort by distance (nearest first)
    enrichedHospitals.sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));

    return enrichedHospitals;
}

/**
 * Fetch a single hospital by ID or Code
 */
async function getHospitalById(hospitalId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    if (isMongoReady) {
        try {
            await syncMysuruHospitals();
            const hospital = await Hospital.findOne({
                $or: [{ _id: hospitalId }, { code: hospitalId }]
            }).lean();
            if (hospital) {
                return {
                    ...hospital,
                    id: hospital._id.toString()
                };
            }
        } catch (e) {
            // ignore and fallback
        }
    }

    const found = DEFAULT_HOSPITALS.find(
        h => h._id === hospitalId || h.code === hospitalId || h.id === hospitalId
    );
    if (!found) return null;
    return { ...found, id: found._id };
}

/**
 * Fetch complete architectural blueprint for a hospital
 */
async function getHospitalBlueprint(hospitalId) {
    const hospital = await getHospitalById(hospitalId);
    if (!hospital) return null;
    return {
        hospitalId: hospital.id || hospital._id,
        hospitalName: hospital.name,
        code: hospital.code,
        blueprint: hospital.blueprint
    };
}

module.exports = {
    getNearbyHospitals,
    getHospitalById,
    getHospitalBlueprint,
    calculateHaversineDistance,
    DEFAULT_HOSPITALS
};
