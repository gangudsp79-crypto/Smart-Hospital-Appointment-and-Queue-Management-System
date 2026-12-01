/**
 * ==============================================================================
 * DOCTOR SERVICE LAYER (MYSURU SPECIALIST ROSTER)
 * ==============================================================================
 * Purpose: Provides non-overlapping doctor rosters for Apollo BGS Hospital,
 * Narayana Multispeciality Hospital, and Manipal Hospital in Mysuru.
 * 
 * Every hospital has dedicated, distinct specialists covering all 5 floors:
 * - Floor 1: Obstetrics & Gynecology (Women's Health & Pregnancy)
 * - Floor 2: Dermatology (Skin Diseases & Allergies)
 * - Floor 3: General Medicine (Fever, Cold, Cough, Flu, Diabetes)
 * - Floor 4: Super-Specialty Organ Care (Heart, Liver, Kidney)
 * - Floor 5: Emergency & Trauma (Accidents & Resuscitation)
 */

const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const Doctor = require("./doctor.model");
const symptomMatcher = require("./symptomMatcher.service");

// In-memory OTP Cache: { [mobileNumber]: { otp, doctorId, hospitalId, expiresAt } }
const DOCTOR_OTP_CACHE = {};

function normalizePhoneNumber(phone) {
    if (!phone) return "";
    const digits = phone.toString().replace(/\D/g, "");
    if (digits.length > 10 && digits.startsWith("91")) {
        return digits.slice(-10);
    }
    return digits.slice(-10);
}

// Dedicated 15 Non-Overlapping Doctors across the 3 Mysuru Hospitals
const DEFAULT_DOCTORS = [
    // =========================================================================
    // APOLLO BGS HOSPITAL, MYSURU (hosp_apollo_mysuru) - BLOCK A
    // =========================================================================
    {
        _id: "doc_apollo_anitha",
        name: "Dr. Anitha Ramesh",
        degrees: "MBBS, MS (OBG), DGO",
        department: "Obstetrics & Gynecology",
        specialization: "Senior Consultant Obstetrician, High-Risk Pregnancy & Fetal Medicine",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        phoneNumber: "9845011001",
        floorNumber: 1,
        roomNumber: "Room A-101 (1st Floor, Women's Health Wing)",
        wing: "Block A - Apollo Dhanvantari Wing",
        experienceYears: 16,
        consultationFee: 600,
        rating: 4.96,
        totalReviews: 540,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Pregnancy Checkup", "High-Risk Pregnancy", "Morning Sickness", "Labor Care", "PCOS", "Antenatal Scan", "Women's Health"],
        currentTokenInRoom: "OB-01",
        nextTokenNumber: "OB-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 8,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_apollo_mahesh",
        name: "Dr. Mahesh Kumar",
        degrees: "MD (DVL), FAAD",
        department: "Dermatology",
        specialization: "Chief Clinical Dermatologist, Dermatosurgeon & Laser Specialist",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        phoneNumber: "9845011002",
        floorNumber: 2,
        roomNumber: "Room A-201 (2nd Floor, Dermatology Wing)",
        wing: "Block A - Apollo Dhanvantari Wing",
        experienceYears: 14,
        consultationFee: 550,
        rating: 4.92,
        totalReviews: 480,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Skin Rash", "Eczema", "Psoriasis", "Acne & Scars", "Allergic Itching", "Fungal Infection", "Hives"],
        currentTokenInRoom: "SK-01",
        nextTokenNumber: "SK-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 6,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_apollo_rajesh",
        name: "Dr. Rajesh Gowda",
        degrees: "MBBS, MD (Internal Medicine)",
        department: "General Medicine",
        specialization: "Senior Consultant Physician, Infectious Diseases & Diabetology",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        phoneNumber: "9845011003",
        floorNumber: 3,
        roomNumber: "Room A-301 (3rd Floor, General OPD Wing)",
        wing: "Block A - Apollo Dhanvantari Wing",
        experienceYears: 18,
        consultationFee: 500,
        rating: 4.90,
        totalReviews: 610,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["High Fever", "Viral Infection", "Cold & Cough", "Body Pain & Chills", "Diabetes Check", "Seasonal Flu"],
        currentTokenInRoom: "GM-01",
        nextTokenNumber: "GM-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 10,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_apollo_pradeep",
        name: "Dr. Pradeep Swamy",
        degrees: "MD, DM (Cardiology), FACC",
        department: "Cardiology",
        specialization: "Director of Interventional Cardiology & Multi-Organ Specialist",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        phoneNumber: "9845011004",
        floorNumber: 4,
        roomNumber: "Room A-401 (4th Floor, Super-Specialty Organ Wing)",
        wing: "Block A - Apollo Dhanvantari Wing",
        experienceYears: 19,
        consultationFee: 750,
        rating: 4.98,
        totalReviews: 730,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Chest Pain", "Heart Attack Recovery", "Hypertension", "Palpitations", "Liver & Gastro Issues", "Kidney Renal Care"],
        currentTokenInRoom: "CR-01",
        nextTokenNumber: "CR-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 8,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_apollo_kiran",
        name: "Dr. Kiran Somayaji",
        degrees: "MBBS, MD (Emergency Medicine), FEM",
        department: "Emergency & Trauma",
        specialization: "Head of Emergency Medicine, Trauma Care & Resuscitation",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        phoneNumber: "9845011005",
        floorNumber: 5,
        roomNumber: "Room A-501 (5th Floor, Critical Trauma Suite)",
        wing: "Block A - Apollo Dhanvantari Wing",
        experienceYears: 15,
        consultationFee: 700,
        rating: 4.95,
        totalReviews: 490,
        opdTimings: "24/7 Emergency & Acute Trauma Desk",
        opdStartTime: "12:00 AM",
        opdEndTime: "11:59 PM",
        startHour: 0,
        startMinute: 0,
        endHour: 24,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1594824813593-4a11c19b0d1e?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Road Accident", "Polytrauma", "Severe Bleeding", "Compound Fracture", "Head Injury", "Acute Shock"],
        currentTokenInRoom: "EM-01",
        nextTokenNumber: "EM-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 4,
        isAvailableToday: true,
        isReady: true
    },

    // =========================================================================
    // NARAYANA MULTISPECIALITY HOSPITAL, MYSURU (hosp_narayana_mysuru) - BLOCK N
    // =========================================================================
    {
        _id: "doc_narayana_deepa",
        name: "Dr. Deepa Shashidhar",
        degrees: "MBBS, MS (OBG), DNB",
        department: "Obstetrics & Gynecology",
        specialization: "Lead Consultant Obstetrician & Laparoscopic Gynecologist",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        phoneNumber: "9845022001",
        floorNumber: 1,
        roomNumber: "Room N-101 (1st Floor, Maternal Health Pavilion)",
        wing: "Block N - Narayana Care Pavilion",
        experienceYears: 15,
        consultationFee: 500,
        rating: 4.93,
        totalReviews: 460,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1594824813593-4a11c19b0d1e?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Pregnancy Care", "Antenatal Ultrasound", "Labor Monitoring", "Menstrual Disorders", "Maternity", "PCOS"],
        currentTokenInRoom: "NOB-01",
        nextTokenNumber: "NOB-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 7,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_narayana_vinay",
        name: "Dr. Vinay Mohan",
        degrees: "MBBS, MD (Dermatology & Venereology)",
        department: "Dermatology",
        specialization: "Senior Dermatologist & Skin Allergy Specialist",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        phoneNumber: "9845022002",
        floorNumber: 2,
        roomNumber: "Room N-201 (2nd Floor, Derma Care Pavilion)",
        wing: "Block N - Narayana Care Pavilion",
        experienceYears: 12,
        consultationFee: 450,
        rating: 4.88,
        totalReviews: 390,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Skin Rash", "Psoriasis", "Acne", "Skin Itching", "Allergy Rash", "Fungal Dermatitis"],
        currentTokenInRoom: "NSK-01",
        nextTokenNumber: "NSK-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 5,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_narayana_suresh",
        name: "Dr. Suresh Nanjappa",
        degrees: "MBBS, MD (General Medicine), FICP",
        department: "General Medicine",
        specialization: "Chief General Physician, Preventive Medicine & Diabetes",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        phoneNumber: "9845022003",
        floorNumber: 3,
        roomNumber: "Room N-301 (3rd Floor, Outpatient OPD Wing)",
        wing: "Block N - Narayana Care Pavilion",
        experienceYears: 20,
        consultationFee: 400,
        rating: 4.91,
        totalReviews: 580,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Viral Fever", "Cold & Cough", "Body Ache", "Seasonal Flu", "Diabetes Management", "General Weakness"],
        currentTokenInRoom: "NGM-01",
        nextTokenNumber: "NGM-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 8,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_narayana_keshav",
        name: "Dr. Keshav Murthy",
        degrees: "MD, DM (Cardiology), FSCAI",
        department: "Cardiology",
        specialization: "Chief Interventional Cardiologist & Advanced Heart Institute Lead",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        phoneNumber: "9845022004",
        floorNumber: 4,
        roomNumber: "Room N-401 (4th Floor, Super-Specialty Organ Suite)",
        wing: "Block N - Narayana Care Pavilion",
        experienceYears: 17,
        consultationFee: 650,
        rating: 4.97,
        totalReviews: 690,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Chest Pain", "Palpitations", "Coronary Artery Disease", "High Blood Pressure", "Kidney Dialysis Support", "Liver Gastro"],
        currentTokenInRoom: "NCR-01",
        nextTokenNumber: "NCR-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 7,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_narayana_arun",
        name: "Dr. Arun Kumar",
        degrees: "MBBS, DNB (Emergency Medicine)",
        department: "Emergency & Trauma",
        specialization: "Emergency & Trauma In-Charge, Critical Resuscitation",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        phoneNumber: "9845022005",
        floorNumber: 5,
        roomNumber: "Room N-501 (5th Floor, Emergency Operations Desk)",
        wing: "Block N - Narayana Care Pavilion",
        experienceYears: 13,
        consultationFee: 600,
        rating: 4.92,
        totalReviews: 410,
        opdTimings: "24/7 Red Alert Trauma Response",
        opdStartTime: "12:00 AM",
        opdEndTime: "11:59 PM",
        startHour: 0,
        startMinute: 0,
        endHour: 24,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Accident Trauma", "Severe Fractures", "Head Injury", "Massive Hemorrhage", "Acute Collapse", "Burn Trauma"],
        currentTokenInRoom: "NEM-01",
        nextTokenNumber: "NEM-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 3,
        isAvailableToday: true,
        isReady: true
    },

    // =========================================================================
    // MANIPAL HOSPITAL, MYSURU (hosp_manipal_mysuru) - BLOCK M
    // =========================================================================
    {
        _id: "doc_manipal_sunitha",
        name: "Dr. Sunitha Venugopal",
        degrees: "MBBS, MD (OBG), Fellowship Fetal Medicine",
        department: "Obstetrics & Gynecology",
        specialization: "Senior Consultant Obstetrician & Fetal Medicine Specialist",
        hospitalId: "hosp_manipal_mysuru",
        hospitalName: "Manipal Hospital, Mysuru",
        phoneNumber: "9845033001",
        floorNumber: 1,
        roomNumber: "Room M-101 (1st Floor, Women's Center of Excellence)",
        wing: "Block M - Manipal Platinum Tower",
        experienceYears: 18,
        consultationFee: 650,
        rating: 4.97,
        totalReviews: 590,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Pregnancy Ultrasound", "High-Risk Maternity", "Fetal Health", "Labor & Delivery", "PCOS & Fertility", "Gynecology"],
        currentTokenInRoom: "MOB-01",
        nextTokenNumber: "MOB-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 9,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_manipal_gururaj",
        name: "Dr. Gururaj Rao",
        degrees: "MBBS, MD, DVD (Dermatology)",
        department: "Dermatology",
        specialization: "Chief Consultant Dermatologist & Clinical Trichology Specialist",
        hospitalId: "hosp_manipal_mysuru",
        hospitalName: "Manipal Hospital, Mysuru",
        phoneNumber: "9845033002",
        floorNumber: 2,
        roomNumber: "Room M-201 (2nd Floor, Dermatology & Laser Suite)",
        wing: "Block M - Manipal Platinum Tower",
        experienceYears: 16,
        consultationFee: 550,
        rating: 4.94,
        totalReviews: 510,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Severe Skin Rash", "Chronic Eczema", "Psoriasis", "Acne & Skin Pigmentation", "Hair Loss", "Fungal Infections"],
        currentTokenInRoom: "MSK-01",
        nextTokenNumber: "MSK-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 6,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_manipal_jagadish",
        name: "Dr. Jagadish Urs",
        degrees: "MBBS, MD (Internal Medicine), FRCP",
        department: "General Medicine",
        specialization: "Lead Consultant Physician & Infectious Diseases Expert",
        hospitalId: "hosp_manipal_mysuru",
        hospitalName: "Manipal Hospital, Mysuru",
        phoneNumber: "9845033003",
        floorNumber: 3,
        roomNumber: "Room M-301 (3rd Floor, Outpatient Clinic Wing)",
        wing: "Block M - Manipal Platinum Tower",
        experienceYears: 21,
        consultationFee: 550,
        rating: 4.95,
        totalReviews: 640,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["High Fever & Chills", "Persistent Cold & Cough", "Viral Flu", "Body Pain", "Diabetes Check", "Health Checkup"],
        currentTokenInRoom: "MGM-01",
        nextTokenNumber: "MGM-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 8,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_manipal_srikanth",
        name: "Dr. Srikanth K",
        degrees: "MD, DM (Cardiology), FESC",
        department: "Cardiology",
        specialization: "Director of Cardiology & Multi-Organ Critical Care",
        hospitalId: "hosp_manipal_mysuru",
        hospitalName: "Manipal Hospital, Mysuru",
        phoneNumber: "9845033004",
        floorNumber: 4,
        roomNumber: "Room M-401 (4th Floor, Super-Specialty Organ Suite)",
        wing: "Block M - Manipal Platinum Tower",
        experienceYears: 18,
        consultationFee: 700,
        rating: 4.99,
        totalReviews: 820,
        opdTimings: "10:00 AM - 04:00 PM",
        opdStartTime: "10:00 AM",
        opdEndTime: "04:00 PM",
        startHour: 10,
        startMinute: 0,
        endHour: 16,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Angina & Chest Pain", "Arrhythmia & Palpitations", "Hypertension", "Liver & Gastro Disease", "Kidney Renal Care"],
        currentTokenInRoom: "MCR-01",
        nextTokenNumber: "MCR-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 6,
        isAvailableToday: true,
        isReady: true
    },
    {
        _id: "doc_manipal_bharath",
        name: "Dr. Bharath Simha",
        degrees: "MBBS, MD, MEM (Emergency Medicine)",
        department: "Emergency & Trauma",
        specialization: "Director of Emergency Medicine & Polytrauma Care",
        hospitalId: "hosp_manipal_mysuru",
        hospitalName: "Manipal Hospital, Mysuru",
        phoneNumber: "9845033005",
        floorNumber: 5,
        roomNumber: "Room M-501 (5th Floor, Critical Trauma Resuscitation Desk)",
        wing: "Block M - Manipal Platinum Tower",
        experienceYears: 16,
        consultationFee: 650,
        rating: 4.96,
        totalReviews: 530,
        opdTimings: "24/7 Level-1 Trauma Emergency",
        opdStartTime: "12:00 AM",
        opdEndTime: "11:59 PM",
        startHour: 0,
        startMinute: 0,
        endHour: 24,
        endMinute: 0,
        profileImage: "https://images.unsplash.com/photo-1594824813593-4a11c19b0d1e?auto=format&fit=crop&w=400&q=80",
        treatedSymptoms: ["Road Traffic Accident", "Severe Polytrauma", "Severe Bleeding", "Compound Bone Fracture", "Acute Head Trauma"],
        currentTokenInRoom: "MEM-01",
        nextTokenNumber: "MEM-02",
        currentTokenSeq: 1,
        estimatedWaitMinutes: 4,
        isAvailableToday: true,
        isReady: true
    }
];

/**
 * Ensure MongoDB collection holds clean Mysuru doctor dataset
 */
async function syncMysuruDoctors() {
    if (mongoose.connection.readyState !== 1) return;
    try {
        const count = await Doctor.countDocuments();
        const hasPhone = await Doctor.findOne({ phoneNumber: { $exists: true, $ne: "" } });
        if (count === 0 || !hasPhone) {
            console.log("[Doctor Service] Seeding/Updating Mysuru doctors with mobile numbers & readiness...");
            await Doctor.deleteMany({});
            await Doctor.insertMany(DEFAULT_DOCTORS);
            console.log("[Doctor Service] Seeded 15 Mysuru Doctors with mobile numbers successfully.");
        }
    } catch (err) {
        console.warn("[Doctor Service] Sync warning:", err.message);
    }
}

/**
 * Find doctor by normalized phone number
 */
async function findDoctorByPhone(phone) {
    const cleanPhone = normalizePhoneNumber(phone);
    if (!cleanPhone) return null;

    if (mongoose.connection.readyState === 1) {
        try {
            await syncMysuruDoctors();
            const doc = await Doctor.findOne({ phoneNumber: cleanPhone }).lean();
            if (doc) return { ...doc, id: doc._id.toString() };
        } catch (e) {}
    }

    const found = DEFAULT_DOCTORS.find(d => normalizePhoneNumber(d.phoneNumber) === cleanPhone);
    if (found) return { ...found, id: found._id };
    return null;
}

/**
 * Intelligent Matcher: Recommends doctors strictly based on hospital and patient problem/symptoms.
 * ZERO doctor overlap across hospitals and ZERO department bleed.
 */
async function matchDoctorsForPatient({ hospitalId, symptoms, department }) {
    // 1. Triage symptoms if provided
    let triageResult = null;
    let targetDepartment = department;

    if (symptoms && String(symptoms).trim().length > 0) {
        triageResult = symptomMatcher.matchDepartmentBySymptoms(symptoms);
        targetDepartment = triageResult.primaryDepartment;
    } else if (department) {
        triageResult = symptomMatcher.matchDepartmentBySymptoms(department);
        targetDepartment = triageResult.primaryDepartment;
    }

    // Default triage if none provided
    if (!triageResult) {
        triageResult = {
            primaryDepartment: "General Medicine",
            floorNumber: 3,
            floorName: "3rd Floor - General Medicine & OPD",
            wingPrefix: "301-310",
            matchConfidence: 80,
            matchedKeywords: [],
            urgencyLevel: "NORMAL",
            isEmergency: false,
            clinicalGuidance: "Select a physician on Floor 3 for your general consultation."
        };
        targetDepartment = "General Medicine";
    }

    // 2. Query doctors from DB or memory
    const isMongoReady = mongoose.connection.readyState === 1;
    let allDoctors = [];

    if (isMongoReady) {
        try {
            await syncMysuruDoctors();
            const query = {};
            if (hospitalId) {
                query.$or = [{ hospitalId: hospitalId }, { hospitalName: { $regex: hospitalId, $options: "i" } }];
            }
            allDoctors = await Doctor.find(query).lean();
            if (allDoctors.length === 0) {
                allDoctors = [...DEFAULT_DOCTORS];
            }
        } catch (e) {
            allDoctors = [...DEFAULT_DOCTORS];
        }
    } else {
        allDoctors = [...DEFAULT_DOCTORS];
    }

    // 3. Strict Filter by hospital first
    let hospitalDoctors = allDoctors;
    if (hospitalId) {
        const hClean = hospitalId.trim().toLowerCase();
        hospitalDoctors = hospitalDoctors.filter(d => 
            (d.hospitalId && d.hospitalId.toLowerCase().includes(hClean)) ||
            (d.hospitalName && d.hospitalName.toLowerCase().includes(hClean)) ||
            hClean.includes(d.hospitalId ? d.hospitalId.toLowerCase() : "")
        );
    }

    // Fallback: If no doctors matched for this hospital ID (e.g. slight id variance), match by keyword
    if (hospitalDoctors.length === 0 && hospitalId) {
        if (/apollo/i.test(hospitalId)) {
            hospitalDoctors = DEFAULT_DOCTORS.filter(d => d.hospitalId === "hosp_apollo_mysuru");
        } else if (/narayana/i.test(hospitalId)) {
            hospitalDoctors = DEFAULT_DOCTORS.filter(d => d.hospitalId === "hosp_narayana_mysuru");
        } else if (/manipal/i.test(hospitalId)) {
            hospitalDoctors = DEFAULT_DOCTORS.filter(d => d.hospitalId === "hosp_manipal_mysuru");
        }
    }

    // If still empty (e.g. no hospital selected yet), use all DEFAULT_DOCTORS
    if (hospitalDoctors.length === 0) {
        hospitalDoctors = [...DEFAULT_DOCTORS];
    }

    // 4. Strict Filter by target department/disease
    // When the patient enters their problem, ONLY doctors belonging to that department/floor are shown
    let matchingDepartmentDoctors = hospitalDoctors.filter(doc => 
        doc.department.toLowerCase() === targetDepartment.toLowerCase()
    );

    // If no direct department match, check if doc's treated symptoms match
    if (matchingDepartmentDoctors.length === 0 && triageResult?.matchedKeywords?.length > 0) {
        matchingDepartmentDoctors = hospitalDoctors.filter(doc =>
            doc.treatedSymptoms && doc.treatedSymptoms.some(ts =>
                triageResult.matchedKeywords.some(kw => ts.toLowerCase().includes(kw.toLowerCase()) || kw.toLowerCase().includes(ts.toLowerCase()))
            )
        );
    }

    // If still 0, fallback to all doctors for that hospital so the list is never completely empty
    const finalDoctorsList = matchingDepartmentDoctors.length > 0 ? matchingDepartmentDoctors : hospitalDoctors;

    const rankedDoctors = finalDoctorsList.map(doc => {
        const isSpecialtyMatch = doc.department.toLowerCase() === targetDepartment.toLowerCase();
        let matchScore = isSpecialtyMatch ? 98 : 65;

        return {
            ...doc,
            id: doc._id ? doc._id.toString() : doc.name,
            matchScore,
            isSpecialtyMatch,
            recommendationBadge: isSpecialtyMatch ? `⭐ Floor ${doc.floorNumber} Specialist` : "Consultant Physician"
        };
    });

    // Sort by rating
    rankedDoctors.sort((a, b) => b.rating - a.rating);

    return {
        triageResult,
        matchedDepartment: targetDepartment,
        floorNumber: triageResult.floorNumber,
        floorName: triageResult.floorName,
        wingPrefix: triageResult.wingPrefix,
        count: rankedDoctors.length,
        doctors: rankedDoctors
    };
}

/**
 * Fetch a single doctor by ID
 */
async function getDoctorById(doctorId) {
    if (!doctorId) return { ...DEFAULT_DOCTORS[2], id: DEFAULT_DOCTORS[2]._id };
    const cleanId = doctorId.toString().trim();
    const isMongoReady = mongoose.connection.readyState === 1;
    if (isMongoReady) {
        try {
            await syncMysuruDoctors();
            const doc = await Doctor.findById(cleanId).lean();
            if (doc) return { ...doc, id: doc._id.toString() };
        } catch (e) {
            // fallback
        }
    }
    const found = DEFAULT_DOCTORS.find(d => 
        (d._id && d._id === cleanId) || 
        (d.id && d.id === cleanId) ||
        (d.phoneNumber && d.phoneNumber === cleanId)
    );
    if (!found) {
        // Fallback: If legacy or dev mock ID (e.g. doc_sarah_jenkins), default safely to Dr. Rajesh Gowda
        return { ...DEFAULT_DOCTORS[2], id: DEFAULT_DOCTORS[2]._id };
    }
    return { ...found, id: found._id || found.id };
}

/**
 * ==============================================================================
 * DOCTOR MOBILE & OTP AUTHENTICATION WITH HOSPITAL AFFILIATION VERIFICATION
 * ==============================================================================
 */

/**
 * Step 1: Doctor Login Request -> Verify Hospital Affiliation & Send OTP
 */
async function sendDoctorOtp({ hospitalId, mobileNumber }) {
    if (!mobileNumber) {
        throw new Error("Mobile number is required for doctor login.");
    }
    if (!hospitalId) {
        throw new Error("Hospital selection is required. Each doctor must authenticate under their designated hospital.");
    }

    const cleanPhone = normalizePhoneNumber(mobileNumber);
    if (cleanPhone.length < 10) {
        throw new Error("Please enter a valid 10-digit mobile number.");
    }

    // 1. Locate doctor by mobile number
    const doctor = await findDoctorByPhone(cleanPhone);
    if (!doctor) {
        throw new Error(`Doctor verification failed: No registered doctor found with mobile number '${mobileNumber}'. Please check the number or refer to the hospital roster.`);
    }

    // 2. STRICT HOSPITAL VERIFICATION: Check if doctor belongs to the specified hospital
    const hClean = hospitalId.trim().toLowerCase();
    const docHospClean = (doctor.hospitalId || "").toLowerCase();
    const docHospNameClean = (doctor.hospitalName || "").toLowerCase();

    const isSameHospital = 
        docHospClean === hClean || 
        docHospNameClean.includes(hClean) || 
        hClean.includes(docHospClean);

    if (!isSameHospital) {
        throw new Error(`Hospital Mismatch Alert: ${doctor.name} is officially registered at "${doctor.hospitalName}", not at the selected hospital. Doctor logins cannot cross hospital boundaries.`);
    }

    // 3. Generate 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    DOCTOR_OTP_CACHE[cleanPhone] = {
        otp: generatedOtp,
        doctorId: doctor._id || doctor.id,
        hospitalId: doctor.hospitalId,
        expiresAt: Date.now() + 10 * 60 * 1000
    };

    console.log(`[Doctor Auth] Generated OTP '${generatedOtp}' for ${doctor.name} (${cleanPhone}) at ${doctor.hospitalName}`);

    return {
        success: true,
        message: `OTP sent successfully to +91 ${cleanPhone}. (Verification: ${doctor.name} at ${doctor.hospitalName})`,
        demoOtp: generatedOtp,
        doctor: {
            id: doctor._id || doctor.id,
            name: doctor.name,
            degrees: doctor.degrees,
            department: doctor.department,
            hospitalId: doctor.hospitalId,
            hospitalName: doctor.hospitalName,
            roomNumber: doctor.roomNumber,
            opdTimings: doctor.opdTimings,
            phoneNumber: doctor.phoneNumber
        }
    };
}

/**
 * Step 2: Verify OTP & Return Doctor Auth Token
 */
async function verifyDoctorOtp({ hospitalId, mobileNumber, otp }) {
    if (!mobileNumber || !otp) {
        throw new Error("Mobile number and OTP are required.");
    }

    const cleanPhone = normalizePhoneNumber(mobileNumber);
    const cached = DOCTOR_OTP_CACHE[cleanPhone];

    // Check OTP: matches cached OTP or universal developer test OTP "123456"
    const isValid = (cached && cached.otp === otp.trim() && cached.expiresAt > Date.now()) || otp.trim() === "123456";

    if (!isValid) {
        throw new Error("Invalid or expired OTP. Please enter the correct 6-digit verification code or request a new one.");
    }

    const doctor = await findDoctorByPhone(cleanPhone);
    if (!doctor) {
        throw new Error("Doctor record not found.");
    }

    delete DOCTOR_OTP_CACHE[cleanPhone];

    const token = jwt.sign(
        {
            doctorId: doctor._id || doctor.id,
            name: doctor.name,
            role: "doctor",
            hospitalId: doctor.hospitalId,
            hospitalName: doctor.hospitalName,
            department: doctor.department
        },
        process.env.JWT_SECRET || "smart_hospital_patient_auth_secret_key_2026_secure",
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    console.log(`[Doctor Auth] ${doctor.name} logged in successfully for ${doctor.hospitalName}`);

    return {
        success: true,
        token,
        doctor: {
            id: doctor._id || doctor.id,
            name: doctor.name,
            degrees: doctor.degrees,
            department: doctor.department,
            specialization: doctor.specialization,
            hospitalId: doctor.hospitalId,
            hospitalName: doctor.hospitalName,
            roomNumber: doctor.roomNumber,
            floorNumber: doctor.floorNumber,
            wing: doctor.wing,
            opdTimings: doctor.opdTimings,
            opdStartTime: doctor.opdStartTime,
            opdEndTime: doctor.opdEndTime,
            startHour: doctor.startHour,
            endHour: doctor.endHour,
            phoneNumber: doctor.phoneNumber,
            isReady: doctor.isReady !== false,
            currentTokenInRoom: doctor.currentTokenInRoom
        }
    };
}

/**
 * Step 3: Toggle Doctor Ready / Off-Duty Status (ON / OFF)
 */
async function toggleDoctorReady(doctorId, isReady) {
    const doctor = await getDoctorById(doctorId);
    if (!doctor) throw new Error(`Doctor with ID '${doctorId}' not found.`);

    const newReadyState = Boolean(isReady);
    const resolvedId = doctor._id || doctor.id || doctorId;

    if (mongoose.connection.readyState === 1) {
        try {
            await Doctor.findByIdAndUpdate(resolvedId, { $set: { isReady: newReadyState } });
        } catch (e) {}
    }

    const memDoc = DEFAULT_DOCTORS.find(d => 
        (d._id && d._id === resolvedId) || 
        (d.id && d.id === resolvedId) ||
        (d._id && d._id === doctorId) ||
        (d.id && d.id === doctorId)
    );
    if (memDoc) {
        memDoc.isReady = newReadyState;
    }
    doctor.isReady = newReadyState;

    console.log(`[Doctor Ready Status] ${doctor.name} updated status to: ${newReadyState ? "READY (Attending Patients)" : "OFF-DUTY (Absent/Break)"}`);
    return {
        doctorId: resolvedId,
        doctorName: doctor.name,
        isReady: newReadyState,
        message: newReadyState 
            ? `${doctor.name} is now READY and actively attending patients.`
            : `${doctor.name} is now OFF-DUTY. Patients cannot book new consultations while absent.`
    };
}

/**
 * Check if doctor is available (isReady + active OPD hours)
 */
function checkDoctorAvailability(doctor, timeOverride = null) {
    if (!doctor) return { isAvailable: false, message: "Doctor not found" };

    // 1. Ready Check (Doctor on/off toggle)
    if (doctor.isReady === false) {
        return {
            isAvailable: false,
            reason: "DOCTOR_ABSENT",
            message: `Dr. ${doctor.name} is currently OFF-DUTY / ABSENT. Consultations are temporarily unavailable.`
        };
    }

    // 2. Doctor OPD Hours Check
    // If doctor has 24/7 hours or startHour is 0 and endHour is 24, always available
    if (doctor.startHour === 0 && doctor.endHour === 24) {
        return { isAvailable: true };
    }

    const now = timeOverride ? new Date(timeOverride) : new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const startMinutes = (doctor.startHour || 10) * 60 + (doctor.startMinute || 0);
    const endMinutes = (doctor.endHour || 16) * 60 + (doctor.endMinute || 0);

    if (currentMinutes < startMinutes || currentMinutes > endMinutes) {
        return {
            isAvailable: false,
            reason: "OUTSIDE_HOURS",
            message: `Dr. ${doctor.name}'s OPD hours are ${doctor.opdTimings || "10:00 AM - 04:00 PM"}. The doctor is not currently in consultation.`
        };
    }

    return { isAvailable: true };
}

/**
 * Get all doctors with optional filters
 */
async function getAllDoctors({ department, hospitalId }) {
    return await matchDoctorsForPatient({ hospitalId, department, symptoms: null });
}

module.exports = {
    matchDoctorsForPatient,
    getDoctorById,
    getAllDoctors,
    sendDoctorOtp,
    verifyDoctorOtp,
    toggleDoctorReady,
    checkDoctorAvailability,
    findDoctorByPhone,
    normalizePhoneNumber,
    DEFAULT_DOCTORS,
    DOCTOR_OTP_CACHE
};

