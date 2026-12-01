/**
 * ==============================================================================
 * HOSPITAL PHARMACY SERVICE LAYER
 * ==============================================================================
 * Purpose: Digital paperless transmission of doctor prescriptions to the
 * pharmacy, medication pack preparation, pickup counter allocation, and
 * the critical "Prescription Ready" patient notification (Project End Point).
 * 
 * Strict Patient Isolation: Every prescription is stored and queried using
 * patientId and medicalRecordNumber to prevent cross-patient mixing.
 */

const mongoose = require("mongoose");
const Prescription = require("./prescription.model");
const Appointment = require("../appointments/appointment.model");
const { sendPatientNotification } = require("../notifications/notification.service");
const { IN_MEMORY_APPOINTMENTS } = require("../appointments/appointment.service");

// In-memory prescriptions store for resilient local dev
const IN_MEMORY_PRESCRIPTIONS = [];

/**
 * Standard medication presets for rapid doctor prescribing
 */
const COMMON_MEDICATIONS_PRESETS = [
    {
        name: "Amoxicillin + Clavulanic Acid (Augmentin 625mg)",
        strength: "625 mg",
        dosageSchedule: "1-0-1 (Morning & Night after meals)",
        durationDays: "5 Days",
        instructions: "Take with food. Complete the full 5-day antibiotic course."
    },
    {
        name: "Paracetamol (Dolo 650mg)",
        strength: "650 mg",
        dosageSchedule: "1-0-1-0 (As needed for fever or pain)",
        durationDays: "3 Days",
        instructions: "Keep 6 hours interval between doses. Do not exceed 4 tablets in 24 hours."
    },
    {
        name: "Pantoprazole Gastro-Resistant (Pan 40mg)",
        strength: "40 mg",
        dosageSchedule: "1-0-0 (Morning 30 mins before breakfast)",
        durationDays: "7 Days",
        instructions: "Swallow whole with a glass of water on an empty stomach."
    },
    {
        name: "Cetirizine Hydrochloride (Zyrtec 10mg)",
        strength: "10 mg",
        dosageSchedule: "0-0-1 (At bedtime)",
        durationDays: "5 Days",
        instructions: "May cause mild drowsiness. Avoid driving or alcohol."
    },
    {
        name: "Atorvastatin (Lipitor 20mg)",
        strength: "20 mg",
        dosageSchedule: "0-0-1 (At bedtime after dinner)",
        durationDays: "30 Days",
        instructions: "Cardiovascular lipid management. Take consistently each evening."
    },
    {
        name: "Metformin Hydrochloride (Glycomet 500mg SR)",
        strength: "500 mg",
        dosageSchedule: "1-0-1 (After breakfast and dinner)",
        durationDays: "30 Days",
        instructions: "Maintain glycemic control. Drink plenty of water."
    }
];

/**
 * Doctor creates and dispatches digital E-Prescription directly to pharmacy online
 */
async function createPrescription(doctorUser, data) {
    const {
        appointmentId,
        diagnosisSummary,
        doctorNotes = "",
        medicines = []
    } = data;

    if (!appointmentId || !diagnosisSummary || medicines.length === 0) {
        throw new Error("Missing required fields: appointmentId, diagnosisSummary, and at least one medicine are required.");
    }

    // 1. Resolve Appointment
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

    // 2. Prepare structured medicine list
    const structuredMedicines = medicines.map(m => ({
        medicineName: m.medicineName || m.name,
        strength: m.strength || "Standard",
        dosageSchedule: m.dosageSchedule || "1-0-1 after food",
        durationDays: m.durationDays || "5 Days",
        quantity: parseInt(m.quantity, 10) || 10,
        instructions: m.instructions || "Take after meals.",
        isPrepared: false
    }));

    const prescriptionPayload = {
        patientId: appointment.patientId.toString(),
        patientName: appointment.patientName,
        medicalRecordNumber: appointment.medicalRecordNumber,
        patientAge: appointment.patientAge || 30,
        patientGender: appointment.patientGender || "Male",
        bloodGroup: appointment.bloodGroup || "O+",

        appointmentId: appointmentId.toString(),
        tokenNumber: appointment.tokenNumber,
        doctorId: (doctorUser.id || doctorUser._id || appointment.doctorId).toString(),
        doctorName: doctorUser.name || appointment.doctorName,
        department: appointment.department,
        roomNumber: appointment.roomNumber || doctorUser.roomNumber || "Room A-301",
        hospitalId: appointment.hospitalId || doctorUser.hospitalId || "hosp_apollo_mysuru",
        hospitalName: appointment.hospitalName || doctorUser.hospitalName || "Apollo BGS Hospital, Mysuru",

        diagnosisSummary,
        doctorNotes: doctorNotes || "Official hospital electronic prescription transmitted directly to pharmacy queue.",
        medicines: structuredMedicines,

        pharmacyId: "central_pharmacy_01",
        pharmacyCounter: "Counter 2 - Express Dispense",
        pharmacistNotes: "Prescription received in pharmacy online queue. Pending packaging.",
        status: "SENT_TO_PHARMACY",
        readyNotificationSent: false,
        qrVerificationCode: `RX:SMART-HOSPITAL:${appointment.medicalRecordNumber}:${Date.now()}`,
        prescribedAt: new Date()
    };

    let createdRx = null;
    if (isMongoReady) {
        try {
            createdRx = await Prescription.create(prescriptionPayload);
        } catch (dbErr) {
            console.warn("[Pharmacy Service] Mongo save failed, falling back to in-memory:", dbErr.message);
        }
    }

    if (!createdRx) {
        createdRx = {
            ...prescriptionPayload,
            _id: `rx_${Date.now()}`,
            id: `rx_${Date.now()}`
        };
        IN_MEMORY_PRESCRIPTIONS.unshift(createdRx);
    }

    // 3. Update appointment status to SENT_TO_PHARMACY
    const rxSummary = {
        prescriptionId: createdRx._id.toString(),
        medicinesCount: structuredMedicines.length,
        pharmacyCounter: "Counter 2 - Express Dispense",
        status: "SENT_TO_PHARMACY",
        readyNotificationSent: false
    };

    if (isMongoReady && appointment._id) {
        try {
            await Appointment.findByIdAndUpdate(appointment._id, {
                $set: {
                    status: "SENT_TO_PHARMACY",
                    prescriptionSummary: rxSummary
                }
            });
        } catch (e) {}
    }
    appointment.status = "SENT_TO_PHARMACY";
    appointment.prescriptionSummary = rxSummary;

    // 4. Send notification to Patient
    await sendPatientNotification({
        patientId: appointment.patientId,
        appointmentId: appointment._id ? appointment._id.toString() : appointmentId,
        type: "PRESCRIPTION_SENT",
        title: "💊 E-Prescription Transmitted to Pharmacy Online",
        message: `Dr. ${createdRx.doctorName} has dispatched your digital receipt with ${structuredMedicines.length} prescribed medications directly to the Hospital Pharmacy. Pharmacy staff is preparing your tablets now!`,
        metadata: {
            tokenNumber: appointment.tokenNumber,
            doctorName: createdRx.doctorName,
            counterNumber: "Central Pharmacy Counter"
        },
        priority: "HIGH"
    });

    console.log(`[Pharmacy Service] Transmitted online E-Prescription ${createdRx._id} to Pharmacy for Token ${appointment.tokenNumber}`);
    return createdRx;
}

/**
 * Pharmacy staff retrieves online incoming prescriptions queue for specific hospital
 */
async function getPharmacyQueue(hospitalId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    let query = {
        status: { $in: ["SENT_TO_PHARMACY", "PREPARING", "READY_FOR_PICKUP"] }
    };
    if (hospitalId) {
        query.hospitalId = hospitalId;
    }

    let dbPrescriptions = [];

    if (isMongoReady) {
        try {
            dbPrescriptions = await Prescription.find(query)
                .sort({ prescribedAt: -1 })
                .lean();
        } catch (e) {
            dbPrescriptions = [];
        }
    }

    let memPrescriptions = IN_MEMORY_PRESCRIPTIONS.filter(
        p => ["SENT_TO_PHARMACY", "PREPARING", "READY_FOR_PICKUP"].includes(p.status)
    );
    if (hospitalId) {
        memPrescriptions = memPrescriptions.filter(p => p.hospitalId === hospitalId);
    }

    const merged = [...dbPrescriptions, ...memPrescriptions];
    const seen = new Set();
    const unique = [];

    for (const item of merged) {
        const key = item._id ? item._id.toString() : item.id;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(item);
        }
    }

    return unique.sort((a, b) => new Date(b.prescribedAt) - new Date(a.prescribedAt));
}

/**
 * Pharmacist marks prescription as being prepared (packaging tablets)
 */
async function markPrescriptionPreparing(prescriptionId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    let rx = null;

    if (isMongoReady) {
        try {
            rx = await Prescription.findById(prescriptionId);
        } catch (e) {}
    }
    if (!rx) {
        rx = IN_MEMORY_PRESCRIPTIONS.find(p => (p._id && p._id.toString() === prescriptionId) || p.id === prescriptionId);
    }

    if (!rx) throw new Error(`Prescription '${prescriptionId}' not found.`);

    rx.status = "PREPARING";
    rx.medicines.forEach(m => { m.isPrepared = true; });
    rx.pharmacistNotes = "Tablets verified and being sealed in dispensing package.";

    if (isMongoReady && rx.save) {
        await rx.save();
    }

    return rx;
}

/**
 * Pharmacist finishes packaging tablets, assigns counter, and DISPATCHES
 * "PRESCRIPTION READY FOR PICKUP" NOTIFICATION TO PATIENT.
 * === THIS IS THE OFFICIAL LIFECYCLE END POINT OF THE SYSTEM ===
 */
async function markPrescriptionReady(prescriptionId, counterNumber = "Counter 2 - Express Dispense") {
    const isMongoReady = mongoose.connection.readyState === 1;
    let rx = null;

    if (isMongoReady) {
        try {
            rx = await Prescription.findById(prescriptionId);
        } catch (e) {}
    }
    if (!rx) {
        rx = IN_MEMORY_PRESCRIPTIONS.find(p => (p._id && p._id.toString() === prescriptionId) || p.id === prescriptionId);
    }

    if (!rx) throw new Error(`Prescription '${prescriptionId}' not found.`);

    rx.status = "READY_FOR_PICKUP";
    rx.pharmacyCounter = counterNumber;
    rx.readyAt = new Date();
    rx.readyNotificationSent = true;
    rx.readyNotificationMessage = `Your medication package is ready for immediate collection at ${counterNumber}. Please present Token ${rx.tokenNumber}.`;

    if (isMongoReady && rx.save) {
        await rx.save();
    }

    // Update appointment state
    let appointment = null;
    if (isMongoReady) {
        try {
            appointment = await Appointment.findById(rx.appointmentId);
            if (appointment) {
                appointment.status = "READY_FOR_PICKUP";
                if (appointment.prescriptionSummary) {
                    appointment.prescriptionSummary.status = "READY_FOR_PICKUP";
                    appointment.prescriptionSummary.pharmacyCounter = counterNumber;
                    appointment.prescriptionSummary.readyNotificationSent = true;
                    appointment.prescriptionSummary.readyAt = new Date();
                }
                await appointment.save();
            }
        } catch (e) {}
    }
    if (!appointment) {
        appointment = IN_MEMORY_APPOINTMENTS.find(a => (a._id && a._id.toString() === rx.appointmentId) || a.id === rx.appointmentId);
        if (appointment) {
            appointment.status = "READY_FOR_PICKUP";
            if (appointment.prescriptionSummary) {
                appointment.prescriptionSummary.status = "READY_FOR_PICKUP";
                appointment.prescriptionSummary.pharmacyCounter = counterNumber;
                appointment.prescriptionSummary.readyNotificationSent = true;
                appointment.prescriptionSummary.readyAt = new Date();
            }
        }
    }

    // === CRITICAL NOTIFICATION: PROJECT END POINT REACHED ===
    const notif = await sendPatientNotification({
        patientId: rx.patientId,
        appointmentId: rx.appointmentId,
        type: "PHARMACY_READY",
        title: `✅ Medicines Ready at ${counterNumber}!`,
        message: `Hello ${rx.patientName}, your prescribed medicines are packaged and ready for pickup at ${counterNumber}. Please show Token #${rx.tokenNumber} to collect your tablets without waiting in queue!`,
        metadata: {
            tokenNumber: rx.tokenNumber,
            counterNumber,
            doctorName: rx.doctorName
        },
        priority: "HIGH"
    });

    console.log(`[Pharmacy Service] 🏁 END POINT REACHED: Dispatched Ready Notification for Token ${rx.tokenNumber} at ${counterNumber}`);
    return { prescription: rx, notification: notif };
}

/**
 * Final handover: mark medicines dispensed
 */
async function markPrescriptionDispensed(prescriptionId) {
    const isMongoReady = mongoose.connection.readyState === 1;
    let rx = null;

    if (isMongoReady) {
        try {
            rx = await Prescription.findById(prescriptionId);
        } catch (e) {}
    }
    if (!rx) {
        rx = IN_MEMORY_PRESCRIPTIONS.find(p => (p._id && p._id.toString() === prescriptionId) || p.id === prescriptionId);
    }

    if (!rx) throw new Error(`Prescription '${prescriptionId}' not found.`);

    rx.status = "DISPENSED";
    rx.dispensedAt = new Date();

    if (isMongoReady && rx.save) {
        await rx.save();
    }

    // Update appointment to COMPLETED
    if (isMongoReady) {
        try {
            await Appointment.findByIdAndUpdate(rx.appointmentId, {
                $set: {
                    status: "COMPLETED",
                    "prescriptionSummary.status": "DISPENSED",
                    "prescriptionSummary.dispensedAt": new Date()
                }
            });
        } catch (e) {}
    }
    const memApt = IN_MEMORY_APPOINTMENTS.find(a => (a._id && a._id.toString() === rx.appointmentId) || a.id === rx.appointmentId);
    if (memApt) {
        memApt.status = "COMPLETED";
        if (memApt.prescriptionSummary) {
            memApt.prescriptionSummary.status = "DISPENSED";
            memApt.prescriptionSummary.dispensedAt = new Date();
        }
    }

    return rx;
}

/**
 * Get prescriptions strictly for a specific patient (Zero Cross-Patient Mixing)
 */
async function getPatientPrescriptions(patientId) {
    if (!patientId) return [];
    const isMongoReady = mongoose.connection.readyState === 1;
    let dbList = [];

    if (isMongoReady) {
        try {
            dbList = await Prescription.find({ patientId: patientId.toString() }).sort({ prescribedAt: -1 }).lean();
        } catch (e) {
            dbList = [];
        }
    }

    const memList = IN_MEMORY_PRESCRIPTIONS.filter(p => p.patientId === patientId.toString());
    const merged = [...dbList, ...memList];
    const seen = new Set();
    const unique = [];

    for (const item of merged) {
        const key = item._id ? item._id.toString() : item.id;
        if (!seen.has(key)) {
            seen.add(key);
            unique.push(item);
        }
    }

    return unique.sort((a, b) => new Date(b.prescribedAt) - new Date(a.prescribedAt));
}

module.exports = {
    createPrescription,
    getPharmacyQueue,
    markPrescriptionPreparing,
    markPrescriptionReady,
    markPrescriptionDispensed,
    getPatientPrescriptions,
    COMMON_MEDICATIONS_PRESETS,
    IN_MEMORY_PRESCRIPTIONS
};
