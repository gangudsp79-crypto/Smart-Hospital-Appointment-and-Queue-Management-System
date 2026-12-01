/**
 * ==============================================================================
 * APPOINTMENT & QUEUE TOKEN MODEL (Mongoose Schema)
 * ==============================================================================
 * Purpose: Stores confirmed OPD appointments, assigned queue tokens, patient
 * symptoms, consulting doctor details, and room allocation.
 */

const mongoose = require("mongoose");

const AppointmentSchema = new mongoose.Schema(
    {
        patientId: {
            type: String,
            required: true,
            index: true
        },
        patientName: {
            type: String,
            required: true
        },
        patientEmail: {
            type: String,
            required: true
        },
        patientPhone: {
            type: String,
            default: ""
        },
        patientAge: {
            type: Number,
            default: 32
        },
        patientGender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            default: "Male"
        },
        bloodGroup: {
            type: String,
            default: "O+"
        },
        medicalRecordNumber: {
            type: String,
            required: true
        },

        // Hospital Details
        hospitalId: {
            type: String,
            required: true
        },
        hospitalName: {
            type: String,
            required: true
        },
        hospitalAddress: {
            type: String,
            default: ""
        },

        // Doctor Details
        doctorId: {
            type: String,
            required: true
        },
        doctorName: {
            type: String,
            required: true
        },
        department: {
            type: String,
            required: true
        },
        roomNumber: {
            type: String,
            required: true
        },
        floorNumber: {
            type: Number,
            default: 1
        },
        wing: {
            type: String,
            default: "Main Wing"
        },
        consultationFee: {
            type: Number,
            default: 35
        },

        // Disease / Symptoms Intake
        symptomsDescription: {
            type: String,
            required: true
        },
        diseaseCategory: {
            type: String,
            default: "General OPD"
        },
        urgencyLevel: {
            type: String,
            enum: ["NORMAL", "MODERATE", "URGENT"],
            default: "NORMAL"
        },

        // Queue & Token Details
        tokenNumber: {
            type: String,
            required: true,
            index: true
        },
        tokenSequenceNumber: {
            type: Number,
            default: 1
        },
        currentTokenInRoom: {
            type: String,
            default: "A-01"
        },
        queuePosition: {
            type: Number,
            default: 3
        },
        estimatedWaitMinutes: {
            type: Number,
            default: 12
        },
        slotTime: {
            type: String,
            default: "Today • Immediate OPD Queue"
        },
        status: {
            type: String,
            enum: [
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
                "READY_FOR_PICKUP",
                "DISPENSED",
                "COMPLETED",
                "CANCELLED"
            ],
            default: "WAITING"
        },
        qrCodeData: {
            type: String,
            default: ""
        },

        // Doctor Clinical Examination & Report
        consultationReport: {
            diagnosis: { type: String, default: "" },
            clinicalNotes: { type: String, default: "" },
            vitalSigns: {
                bp: { type: String, default: "120/80 mmHg" },
                pulse: { type: String, default: "76 bpm" },
                temp: { type: String, default: "98.6 °F" },
                spo2: { type: String, default: "99 %" }
            },
            examinedAt: { type: Date }
        },

        // Lab Order Link & Summary
        labOrderSummary: {
            type: mongoose.Schema.Types.Mixed,
            default: null
        },

        // Pharmacy & E-Prescription Link & Summary
        prescriptionSummary: {
            prescriptionId: { type: String, default: "" },
            medicinesCount: { type: Number, default: 0 },
            pharmacyCounter: { type: String, default: "" },
            status: { type: String, default: "" },
            readyNotificationSent: { type: Boolean, default: false },
            readyAt: { type: Date },
            dispensedAt: { type: Date }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Appointment", AppointmentSchema);

