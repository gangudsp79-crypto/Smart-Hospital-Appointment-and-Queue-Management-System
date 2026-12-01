/**
 * ==============================================================================
 * APPOINTMENT & QUEUE SERVICE LAYER
 * ==============================================================================
 * Purpose: Business logic for booking OPD appointments, generating real-time
 * queue tokens, computing wait times, and synchronizing with patient state.
 */

const mongoose = require("mongoose");
const Appointment = require("./appointment.model");
const User = require("../patients/patient.model");
const hospitalService = require("../hospitals/hospital.service");
const doctorService = require("../doctors/doctor.service");
const { sendPatientNotification } = require("../notifications/notification.service");

// In-memory appointments cache seeded with realistic clinical cases for local dev resilience
const IN_MEMORY_APPOINTMENTS = [
    {
        _id: "apt_demo_rajesh_01",
        id: "apt_demo_rajesh_01",
        patientId: "demo_patient_robert_evans",
        patientName: "Robert Evans (Demo Patient)",
        patientEmail: "patient.demo@smarthospital.org",
        patientPhone: "+1 (555) 438-9902",
        patientAge: 38,
        patientGender: "Male",
        bloodGroup: "B+",
        medicalRecordNumber: "MRN-2026-772819",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        hospitalAddress: "Adichunchanagiri Road, Kuvempunagar, Mysuru",
        doctorId: "doc_apollo_rajesh",
        doctorName: "Dr. Rajesh Gowda",
        department: "General Medicine",
        roomNumber: "Room A-301 (3rd Floor, General OPD Wing)",
        floorNumber: 3,
        wing: "Block A - Apollo Dhanvantari Wing",
        consultationFee: 500,
        symptomsDescription: "High fever (102°F), persistent dry cough, body chills and severe fatigue for 3 days.",
        diseaseCategory: "General Medicine",
        urgencyLevel: "HIGH",
        tokenNumber: "GM-01",
        tokenSequenceNumber: 1,
        currentTokenInRoom: "GM-01",
        queuePosition: 0,
        estimatedWaitMinutes: 5,
        slotTime: "Today • Immediate OPD Queue",
        status: "CALLING_SOON",
        qrCodeData: "SMARTHOSPITAL:APOLLO:GM-01:MRN-2026-772819",
        createdAt: new Date(Date.now() - 15 * 60000).toISOString()
    },
    {
        _id: "apt_demo_rajesh_02",
        id: "apt_demo_rajesh_02",
        patientId: "patient_sneha_02",
        patientName: "Sneha Patil",
        patientEmail: "sneha.patil@example.com",
        patientPhone: "+91 98860 44210",
        patientAge: 29,
        patientGender: "Female",
        bloodGroup: "O+",
        medicalRecordNumber: "MRN-2026-881234",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        hospitalAddress: "Adichunchanagiri Road, Kuvempunagar, Mysuru",
        doctorId: "doc_apollo_rajesh",
        doctorName: "Dr. Rajesh Gowda",
        department: "General Medicine",
        roomNumber: "Room A-301 (3rd Floor, General OPD Wing)",
        floorNumber: 3,
        wing: "Block A - Apollo Dhanvantari Wing",
        consultationFee: 500,
        symptomsDescription: "Severe headache, sore throat and seasonal flu symptoms.",
        diseaseCategory: "General Medicine",
        urgencyLevel: "NORMAL",
        tokenNumber: "GM-02",
        tokenSequenceNumber: 2,
        currentTokenInRoom: "GM-01",
        queuePosition: 1,
        estimatedWaitMinutes: 10,
        slotTime: "Today • Immediate OPD Queue",
        status: "WAITING",
        qrCodeData: "SMARTHOSPITAL:APOLLO:GM-02:MRN-2026-881234",
        createdAt: new Date(Date.now() - 10 * 60000).toISOString()
    },
    {
        _id: "apt_demo_anitha_01",
        id: "apt_demo_anitha_01",
        patientId: "patient_pooja_03",
        patientName: "Pooja Hegde",
        patientEmail: "pooja.hegde@example.com",
        patientPhone: "+91 98455 12099",
        patientAge: 27,
        patientGender: "Female",
        bloodGroup: "A+",
        medicalRecordNumber: "MRN-2026-554210",
        hospitalId: "hosp_apollo_mysuru",
        hospitalName: "Apollo BGS Hospital, Mysuru",
        doctorId: "doc_apollo_anitha",
        doctorName: "Dr. Anitha Ramesh",
        department: "Obstetrics & Gynecology",
        roomNumber: "Room A-101 (1st Floor, Women's Health Wing)",
        floorNumber: 1,
        wing: "Block A - Apollo Dhanvantari Wing",
        consultationFee: 600,
        symptomsDescription: "Antenatal 24-week trimester checkup and ultrasound scan review.",
        diseaseCategory: "Obstetrics & Gynecology",
        urgencyLevel: "NORMAL",
        tokenNumber: "OB-01",
        tokenSequenceNumber: 1,
        currentTokenInRoom: "OB-01",
        queuePosition: 0,
        estimatedWaitMinutes: 5,
        slotTime: "Today • Immediate OPD Queue",
        status: "CALLING_SOON",
        qrCodeData: "SMARTHOSPITAL:APOLLO:OB-01:MRN-2026-554210",
        createdAt: new Date(Date.now() - 20 * 60000).toISOString()
    },
    {
        _id: "apt_demo_suresh_01",
        id: "apt_demo_suresh_01",
        patientId: "patient_venkatesh_04",
        patientName: "Venkatesh Murthy",
        patientEmail: "v.murthy@example.com",
        patientPhone: "+91 99001 55670",
        patientAge: 54,
        patientGender: "Male",
        bloodGroup: "B+",
        medicalRecordNumber: "MRN-2026-663912",
        hospitalId: "hosp_narayana_mysuru",
        hospitalName: "Narayana Multispeciality Hospital, Mysuru",
        doctorId: "doc_narayana_suresh",
        doctorName: "Dr. Suresh Nanjappa",
        department: "General Medicine",
        roomNumber: "Room N-301 (3rd Floor, Internal Medicine Wing)",
        floorNumber: 3,
        wing: "Block B - Narayana Suvarna Wing",
        consultationFee: 450,
        symptomsDescription: "Blood sugar fluctuation, polyuria and general weakness.",
        diseaseCategory: "General Medicine",
        urgencyLevel: "NORMAL",
        tokenNumber: "GM-01",
        tokenSequenceNumber: 1,
        currentTokenInRoom: "GM-01",
        queuePosition: 0,
        estimatedWaitMinutes: 5,
        slotTime: "Today • Immediate OPD Queue",
        status: "CALLING_SOON",
        qrCodeData: "SMARTHOSPITAL:NARAYANA:GM-01:MRN-2026-663912",
        createdAt: new Date(Date.now() - 25 * 60000).toISOString()
    }
];

/**
/**
 * Department prefix mapping for consistent token formatting
 */
const DEPARTMENT_PREFIX_MAP = {
    "Obstetrics & Gynecology": "OB",
    "Dermatology": "SK",
    "General Medicine": "GM",
    "Cardiology": "CR",
    "Emergency & Trauma": "EM"
};

/**
 * Active statuses where a patient is considered to hold an in-progress token
 */
const ACTIVE_TOKEN_STATUSES = [
    "CONFIRMED",
    "WAITING",
    "CALLING_SOON",
    "IN_CONSULTATION",
    "LAB_ORDERED",
    "LAB_PROCESSING",
    "LAB_COMPLETED",
    "IN_REVIEW",
    "PRESCRIPTION_GENERATED",
    "SENT_TO_PHARMACY",
    "PHARMACY_PREPARING",
    "READY_FOR_PICKUP"
];

/**
 * Book an OPD Appointment & Generate Live Queue Token
 * Enforces:
 * 1. Strict single active token per patient per hospital
 * 2. Token assignment hours: strictly 09:00 AM to 03:30 PM (with optional bypass flag for off-hours testing)
 * 3. Doctor availability & OPD timing check (and ready ON/OFF toggle)
 * 4. Deterministic ordered sequential token numbering (#1, #2, #3...)
 */
async function bookAppointment(patientUser, data) {
    const {
        hospitalId,
        doctorId,
        symptomsDescription,
        patientName,
        patientAge,
        patientGender,
        patientPhone,
        bloodGroup,
        slotDate,
        bypassTimeCheck,
        overrideTime
    } = data;

    if (!hospitalId || !doctorId || !symptomsDescription) {
        throw new Error("Missing required fields: hospitalId, doctorId, and symptomsDescription are required.");
    }

    const patientId = (patientUser._id || patientUser.id || "demo_patient").toString();

    // 1. Fetch Hospital & Doctor info
    const hospital = await hospitalService.getHospitalById(hospitalId);
    const doctor = await doctorService.getDoctorById(doctorId);

    if (!hospital) {
        throw new Error(`Hospital with ID '${hospitalId}' not found.`);
    }
    if (!doctor) {
        throw new Error(`Doctor with ID '${doctorId}' not found.`);
    }

    // 2. RULE 1: STRICT SINGLE TOKEN PER HOSPITAL PER PATIENT
    // Patient who logs in with Google account cannot take multiple tokens at the same hospital
    const patientAppointments = await getPatientAppointments(patientId);
    const activeInHospital = patientAppointments.find(
        a => (a.hospitalId === hospitalId || a.hospitalId === hospital.id) &&
             ACTIVE_TOKEN_STATUSES.includes(a.status)
    );

    if (data.cancelPreviousToken && activeInHospital) {
        activeInHospital.status = "CANCELLED";
    } else if (activeInHospital) {
        throw new Error(
            `You already hold an active Token (${activeInHospital.tokenNumber}) at ${activeInHospital.hospitalName || hospital.name}. ` +
            `To maintain fair queue access, each patient can have only ONE active token per hospital at a time. ` +
            `Please complete or cancel your existing token before requesting a new one.`
        );
    }

    // 3. RULE 2: TOKEN ASSIGNMENT TIMING (09:00 AM to 03:30 PM)
    const now = overrideTime ? new Date(overrideTime) : new Date();
    if (!bypassTimeCheck) {
        const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
        const windowStartTime = 9 * 60; // 09:00 AM (540 mins)
        const windowEndTime = 15 * 60 + 30; // 03:30 PM (930 mins)

        if (currentTotalMinutes < windowStartTime || currentTotalMinutes > windowEndTime) {
            throw new Error(
                `Token assignment hours are strictly from 09:00 AM to 03:30 PM. ` +
                `Token booking is currently closed. Please return during active OPD token issuance hours.`
            );
        }
    }

    // 4. RULE 3: DOCTOR READINESS & OPD HOURS CHECK
    if (doctor.isReady === false) {
        throw new Error(
            `Dr. ${doctor.name} is currently OFF-DUTY or on break. Token assignment is unavailable at this moment.`
        );
    }

    if (!bypassTimeCheck && (doctor.startHour !== 0 || doctor.endHour !== 24)) {
        const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
        const docStartMinutes = (doctor.startHour || 10) * 60 + (doctor.startMinute || 0);
        const docEndMinutes = (doctor.endHour || 16) * 60 + (doctor.endMinute || 0);

        if (currentTotalMinutes < docStartMinutes || currentTotalMinutes > docEndMinutes) {
            throw new Error(
                `Dr. ${doctor.name}'s OPD consultation hours are ${doctor.opdTimings || "10:00 AM - 04:00 PM"}. ` +
                `The doctor is not currently available for patient meetings.`
            );
        }
    }

    // 5. RULE 4: ORDERED SEQUENTIAL TOKEN GENERATION
    // Tokens are ordered deterministically (#1, #2, #3...) per doctor/hospital
    const prefix = DEPARTMENT_PREFIX_MAP[doctor.department] || "A";
    const existingDoctorQueue = await getDoctorQueue(doctorId);
    
    // Find highest tokenSequenceNumber or count
    const sequenceNumber = existingDoctorQueue.length + 1;
    const tokenNumber = `${prefix}-${String(sequenceNumber).padStart(2, "0")}`;
    const tokenSequenceNumber = sequenceNumber;

    // Doctor's current serving token starts with first token
    const currentTokenInRoom = doctor.currentTokenInRoom && doctor.currentTokenInRoom !== "A-101" 
        ? doctor.currentTokenInRoom 
        : `${prefix}-01`;

    // Calculate queue position based on waiting patients ahead
    const activeWaitingAhead = existingDoctorQueue.filter(
        a => ["WAITING", "CALLING_SOON"].includes(a.status)
    ).length;
    
    const queuePosition = activeWaitingAhead;
    const estimatedWaitMinutes = queuePosition * 5; // ~5 mins per consultation average

    // Status: if wait time <= 10 mins, mark CALLING_SOON, else WAITING
    const queueStatus = estimatedWaitMinutes <= 10 ? "CALLING_SOON" : "WAITING";

    const appointmentPayload = {
        patientId,
        patientName: patientName || patientUser.name || "Patient",
        patientEmail: patientUser.email || "patient@example.com",
        patientPhone: patientPhone || patientUser.phoneNumber || "+91 98450 12345",
        patientAge: parseInt(patientAge, 10) || 30,
        patientGender: patientGender || "Male",
        bloodGroup: bloodGroup || patientUser.bloodGroup || "O+",
        medicalRecordNumber: patientUser.medicalRecordNumber || `MRN-2026-${Math.floor(100000 + Math.random() * 900000)}`,

        hospitalId: hospital.id || hospitalId,
        hospitalName: hospital.name,
        hospitalAddress: hospital.address,

        doctorId: doctor.id || doctorId,
        doctorName: doctor.name,
        department: doctor.department,
        roomNumber: doctor.roomNumber,
        floorNumber: doctor.floorNumber || 1,
        wing: doctor.wing || hospital.blueprint?.wing || "Main Wing",
        consultationFee: doctor.consultationFee || 500,

        symptomsDescription: symptomsDescription.trim(),
        diseaseCategory: doctor.department,
        urgencyLevel: data.urgencyLevel || "NORMAL",

        tokenNumber,
        tokenSequenceNumber,
        currentTokenInRoom,
        queuePosition,
        estimatedWaitMinutes,
        slotTime: slotDate ? `${slotDate} • OPD Slot` : "Today • Immediate OPD Queue",
        status: queueStatus,
        qrCodeData: `SMARTHOSPITAL:${hospital.code || "APEX"}:${tokenNumber}:${patientUser.medicalRecordNumber || "MRN"}`
    };

    // 6. Persist Appointment in MongoDB or memory
    const isMongoReady = mongoose.connection.readyState === 1;
    let createdAppointment = null;

    if (isMongoReady) {
        try {
            createdAppointment = await Appointment.create(appointmentPayload);
            console.log(`[Appointment Service] Created appointment in MongoDB: ${createdAppointment._id} (Token: ${tokenNumber}, Seq: #${tokenSequenceNumber})`);
        } catch (dbErr) {
            console.warn("[Appointment Service] Mongo save failed, falling back to in-memory:", dbErr.message);
        }
    }

    if (!createdAppointment) {
        createdAppointment = {
            ...appointmentPayload,
            _id: `apt_${Date.now()}`,
            id: `apt_${Date.now()}`,
            createdAt: new Date().toISOString()
        };
        IN_MEMORY_APPOINTMENTS.unshift(createdAppointment);
    }

    // 7. Update Patient's Active Queue Token so Dashboard updates immediately
    const updatedActiveToken = {
        tokenNumber,
        tokenSequenceNumber,
        department: `${doctor.department} / ${doctor.roomNumber}`,
        doctorName: doctor.name,
        roomNumber: doctor.roomNumber,
        currentTokenInRoom,
        estimatedWaitMinutes,
        status: queueStatus,
        hospitalId: hospital.id || hospitalId,
        hospitalName: hospital.name,
        symptoms: symptomsDescription,
        assignedAt: new Date()
    };

    if (isMongoReady && patientUser._id) {
        try {
            await User.findByIdAndUpdate(patientUser._id, {
                $set: { activeQueueToken: updatedActiveToken }
            });
            console.log(`[Appointment Service] Updated patient activeQueueToken for ${patientUser.name}`);
        } catch (updateErr) {
            console.warn("[Appointment Service] Could not update patient token in DB:", updateErr.message);
        }
    }

    if (patientUser) {
        patientUser.activeQueueToken = updatedActiveToken;
        const authService = require("../auth/auth.service");
        authService.setInMemoryUser(patientId, { activeQueueToken: updatedActiveToken });
    }

    return {
        appointment: createdAppointment,
        activeQueueToken: updatedActiveToken
    };
}

/**
 * Get appointments for logged-in patient
 */
async function getPatientAppointments(patientId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    let appointments = [];

    if (isMongoReady) {
        try {
            appointments = await Appointment.find({ patientId: patientId.toString() })
                .sort({ createdAt: -1 })
                .lean();
        } catch (e) {
            appointments = [];
        }
    }

    // Combine with in-memory if needed
    const memoryMatches = IN_MEMORY_APPOINTMENTS.filter(
        a => a.patientId === patientId.toString()
    );

    const merged = [...appointments, ...memoryMatches];
    // Remove duplicates by _id or tokenNumber
    const unique = [];
    const seen = new Set();
    for (const item of merged) {
        const key = item._id ? item._id.toString() : item.tokenNumber;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(item);
        }
    }

    return unique;
}

/**
 * Get active queue of patients for a specific doctor
 */
async function getDoctorQueue(doctorId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    let dbAppointments = [];

    const doctor = await doctorService.getDoctorById(doctorId);
    const resolvedDocId = doctor ? (doctor._id || doctor.id || doctorId).toString() : (doctorId || "").toString();
    const doctorNameLower = doctor && doctor.name ? doctor.name.toLowerCase() : "";

    if (isMongoReady) {
        try {
            const orFilters = [
                { doctorId: resolvedDocId },
                { doctorId: (doctorId || "").toString() }
            ];
            if (doctorNameLower) {
                orFilters.push({ doctorName: { $regex: doctorNameLower, $options: "i" } });
            }
            dbAppointments = await Appointment.find({ $or: orFilters })
                .sort({ createdAt: 1 })
                .lean();
        } catch (e) {
            dbAppointments = [];
        }
    }

    const memAppointments = IN_MEMORY_APPOINTMENTS.filter(a => {
        if (!a) return false;
        const aptDocId = (a.doctorId || "").toString();
        if (aptDocId === resolvedDocId || aptDocId === (doctorId || "").toString()) return true;
        if (doctorNameLower && a.doctorName && a.doctorName.toLowerCase().includes(doctorNameLower)) return true;
        // Fallback for doc_sarah_jenkins dev mock
        if (doctorId === "doc_sarah_jenkins" && (aptDocId.includes("rajesh") || a.department === "General Medicine")) return true;
        return false;
    });

    const merged = [...dbAppointments, ...memAppointments];
    const seen = new Set();
    const unique = [];

    for (const item of merged) {
        const key = item._id ? item._id.toString() : item.tokenNumber;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(item);
        }
    }

    return unique;
}

/**
 * Advance doctor queue: calls next token, recalculates wait times,
 * and triggers 10-Minute Prior Alert for patients when ETA <= 10 mins!
 */
async function advanceDoctorQueue(doctorId, nextTokenNumber) {
    const doctor = await doctorService.getDoctorById(doctorId);
    if (!doctor) throw new Error(`Doctor with ID '${doctorId}' not found.`);

    // If explicit next token not provided, advance numerically or cycle
    let newCurrentToken = nextTokenNumber;
    if (!newCurrentToken) {
        const currentToken = doctor.currentTokenInRoom || "C-21";
        const parts = currentToken.split("-");
        const prefix = parts[0] || "C";
        const currentNum = parseInt(parts[1], 10) || 20;
        newCurrentToken = `${prefix}-${currentNum + 1}`;
    }

    // Update doctor's current serving token
    doctor.currentTokenInRoom = newCurrentToken;

    // Get all appointments for this doctor
    const queueList = await getDoctorQueue(doctorId);
    const avgConsultationMinutes = 5; // Realistic clinical average
    const callingSoonTokens = [];

    // Filter to active/waiting/in-progress appointments
    const activeWaiting = queueList.filter(
        a => !["COMPLETED", "CANCELLED", "DISPENSED"].includes(a.status)
    );

    for (let i = 0; i < activeWaiting.length; i++) {
        const apt = activeWaiting[i];
        apt.currentTokenInRoom = newCurrentToken;

        // Calculate queue position relative to current serving token
        const patientsAhead = Math.max(0, i);
        const estimatedWaitMinutes = patientsAhead * avgConsultationMinutes;
        apt.queuePosition = patientsAhead;
        apt.estimatedWaitMinutes = estimatedWaitMinutes;

        // 10-Minute Alert Trigger Condition:
        // When wait time <= 10 minutes and not yet in consultation
        const isTenMinuteAlert = estimatedWaitMinutes <= 10 && estimatedWaitMinutes >= 0;
        const previousStatus = apt.status;

        if (isTenMinuteAlert && previousStatus === "WAITING") {
            apt.status = "CALLING_SOON";
            callingSoonTokens.push(apt.tokenNumber);

            // Send Real-time 10-Minute Prior Notification to this patient
            await sendPatientNotification({
                patientId: apt.patientId,
                appointmentId: apt._id ? apt._id.toString() : apt.tokenNumber,
                type: "QUEUE_10MIN_ALERT",
                title: `🔔 10-Minute Prior Alert: Token ${apt.tokenNumber}`,
                message: `Your token ${apt.tokenNumber} is expected in approximately ${estimatedWaitMinutes} minutes with ${apt.doctorName} at ${apt.roomNumber}. Please arrive at the waiting lounge now!`,
                metadata: {
                    tokenNumber: apt.tokenNumber,
                    roomNumber: apt.roomNumber,
                    doctorName: apt.doctorName,
                    estimatedWaitMinutes
                },
                priority: "HIGH"
            });
        }

        // Persist update in DB if ready
        if (mongoose.connection.readyState === 1 && apt._id) {
            try {
                await Appointment.findByIdAndUpdate(apt._id, {
                    $set: {
                        currentTokenInRoom: newCurrentToken,
                        queuePosition: patientsAhead,
                        estimatedWaitMinutes,
                        status: apt.status
                    }
                });
                // Also update patient's activeQueueToken
                await User.findByIdAndUpdate(apt.patientId, {
                    $set: {
                        "activeQueueToken.currentTokenInRoom": newCurrentToken,
                        "activeQueueToken.queuePosition": patientsAhead,
                        "activeQueueToken.estimatedWaitMinutes": estimatedWaitMinutes,
                        "activeQueueToken.status": apt.status
                    }
                });
            } catch (e) {}
        }
    }

    console.log(`[Queue Engine] Doctor ${doctor.name} advanced queue to ${newCurrentToken}. Updated ${activeWaiting.length} patients.`);
    return {
        doctorId,
        doctorName: doctor.name,
        currentTokenInRoom: newCurrentToken,
        updatedPatientsCount: activeWaiting.length,
        callingSoonTokens
    };
}

/**
 * Doctor records clinical examination report & diagnosis
 */
async function recordConsultation(appointmentId, reportData) {
    const {
        diagnosis,
        clinicalNotes = "",
        vitalSigns = { bp: "120/80", pulse: "74", temp: "98.6", spo2: "99" }
    } = reportData;

    if (!diagnosis) {
        throw new Error("Diagnosis is required to submit clinical examination report.");
    }

    const isMongoReady = mongoose.connection.readyState === 1;
    let appointment = null;

    if (isMongoReady) {
        try {
            appointment = await Appointment.findById(appointmentId);
        } catch (e) {}
    }
    if (!appointment) {
        appointment = IN_MEMORY_APPOINTMENTS.find(a => (a._id && a._id.toString() === appointmentId) || a.id === appointmentId);
    }

    if (!appointment) {
        throw new Error(`Appointment '${appointmentId}' not found.`);
    }

    const consultationReport = {
        diagnosis,
        clinicalNotes: clinicalNotes || "Patient examined clinically. Diagnosis confirmed.",
        vitalSigns,
        examinedAt: new Date()
    };

    appointment.consultationReport = consultationReport;
    if (appointment.status === "WAITING" || appointment.status === "CALLING_SOON") {
        appointment.status = "IN_CONSULTATION";
    }

    if (isMongoReady && appointment.save) {
        await appointment.save();
    }

    console.log(`[Doctor Consultation] Saved clinical report for Appointment ${appointmentId} (Token ${appointment.tokenNumber}): Diagnosis: "${diagnosis}"`);
    return appointment;
}

/**
 * Cancel an active appointment (allows patient to book another token at the hospital)
 */
async function cancelAppointment(patientId, appointmentId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    let appointment = null;

    if (isMongoReady) {
        try {
            appointment = await Appointment.findById(appointmentId);
            if (appointment) {
                appointment.status = "CANCELLED";
                await appointment.save();
            }
        } catch (e) {}
    }

    const memApt = IN_MEMORY_APPOINTMENTS.find(a => (a._id && a._id.toString() === appointmentId) || a.id === appointmentId);
    if (memApt) {
        memApt.status = "CANCELLED";
    }

    if (patientId) {
        const authService = require("../auth/auth.service");
        authService.setInMemoryUser(patientId, { activeQueueToken: null });
    }

    if (patientId && isMongoReady) {
        try {
            await User.findByIdAndUpdate(patientId, {
                $unset: { activeQueueToken: 1 }
            });
        } catch (e) {}
    }

    return {
        success: true,
        message: "Token appointment cancelled successfully. You may now book a new token."
    };
}

module.exports = {
    bookAppointment,
    getPatientAppointments,
    getDoctorQueue,
    advanceDoctorQueue,
    recordConsultation,
    cancelAppointment,
    ACTIVE_TOKEN_STATUSES,
    IN_MEMORY_APPOINTMENTS
};

