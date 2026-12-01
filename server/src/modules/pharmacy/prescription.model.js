/**
 * ==============================================================================
 * E-PRESCRIPTION & PHARMACY FULFILLMENT MODEL (Mongoose Schema)
 * ==============================================================================
 * Purpose: Stores digital medicine receipts and prescriptions written by doctors,
 * transmitted directly to the hospital pharmacy online.
 * Tracks tablet preparation, pickup counter assignment, and ready notification.
 * 
 * Strict Isolation: Keyed by patientId and medicalRecordNumber to ensure each
 * patient's prescription data remains strictly confidential and isolated.
 */

const mongoose = require("mongoose");

const MedicineItemSchema = new mongoose.Schema({
    medicineName: {
        type: String,
        required: true
    },
    strength: {
        type: String,
        default: ""
    },
    dosageSchedule: {
        type: String,
        required: true,
        default: "1-0-1 (Morning & Night after food)"
    },
    durationDays: {
        type: String,
        required: true,
        default: "5 Days"
    },
    quantity: {
        type: Number,
        default: 10
    },
    instructions: {
        type: String,
        default: "Take after meals with water."
    },
    isPrepared: {
        type: Boolean,
        default: false
    }
});

const PrescriptionSchema = new mongoose.Schema(
    {
        // Patient Information & Strict Isolation
        patientId: {
            type: String,
            required: true,
            index: true
        },
        patientName: {
            type: String,
            required: true
        },
        medicalRecordNumber: {
            type: String,
            required: true,
            index: true
        },
        patientAge: {
            type: Number,
            default: 30
        },
        patientGender: {
            type: String,
            default: "Male"
        },
        bloodGroup: {
            type: String,
            default: "O+"
        },

        // Originating Consultation & Doctor
        appointmentId: {
            type: String,
            required: true,
            index: true
        },
        tokenNumber: {
            type: String,
            required: true
        },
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
        hospitalId: {
            type: String,
            default: "hosp_apollo_mysuru",
            index: true
        },
        hospitalName: {
            type: String,
            default: "Apollo BGS Hospital, Mysuru"
        },

        // Clinical Diagnosis Summary
        diagnosisSummary: {
            type: String,
            required: true
        },
        doctorNotes: {
            type: String,
            default: ""
        },

        // Prescribed Medicines List
        medicines: [MedicineItemSchema],

        // Online Pharmacy Fulfillment & Queue Reduction
        pharmacyId: {
            type: String,
            default: "central_pharmacy_01"
        },
        pharmacyCounter: {
            type: String,
            default: "Counter 2 - Express Dispense"
        },
        pharmacistNotes: {
            type: String,
            default: ""
        },
        
        // Status Lifecycle (End Point when READY_FOR_PICKUP notification is sent)
        status: {
            type: String,
            enum: ["SENT_TO_PHARMACY", "PREPARING", "READY_FOR_PICKUP", "DISPENSED"],
            default: "SENT_TO_PHARMACY",
            index: true
        },
        readyNotificationSent: {
            type: Boolean,
            default: false
        },
        readyNotificationMessage: {
            type: String,
            default: ""
        },

        // Digital Signature & Security Verification
        digitalRxNumber: {
            type: String,
            unique: true,
            default: () => `RX-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`
        },
        qrVerificationCode: {
            type: String,
            default: ""
        },

        // Timestamps
        prescribedAt: {
            type: Date,
            default: Date.now
        },
        readyAt: {
            type: Date
        },
        dispensedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Prescription", PrescriptionSchema);
