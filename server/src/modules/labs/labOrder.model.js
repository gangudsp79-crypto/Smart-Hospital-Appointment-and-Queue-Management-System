/**
 * ==============================================================================
 * LAB ORDER MODEL (Mongoose Schema)
 * ==============================================================================
 * Purpose: Stores online laboratory test orders requested by doctors, tracks
 * sample collection, test results, normal reference ranges, and return transmission
 * back to the consulting doctor.
 * 
 * Strict Isolation: Every lab test is strictly keyed by patientId, appointmentId,
 * and medicalRecordNumber to ensure zero data mixing between patients.
 */

const mongoose = require("mongoose");

const LabTestItemSchema = new mongoose.Schema({
    testName: {
        type: String,
        required: true
    },
    code: {
        type: String,
        default: ""
    },
    sampleType: {
        type: String,
        enum: ["Blood", "Serum", "Plasma", "Urine", "Imaging / X-Ray", "Other"],
        default: "Blood"
    },
    resultValue: {
        type: String,
        default: "Pending"
    },
    unit: {
        type: String,
        default: ""
    },
    referenceRange: {
        type: String,
        default: "Normal"
    },
    isAbnormal: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ["PENDING", "COMPLETED"],
        default: "PENDING"
    }
});

const LabOrderSchema = new mongoose.Schema(
    {
        // Patient Reference & Isolation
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
            required: true,
            index: true
        },
        doctorName: {
            type: String,
            required: true
        },
        department: {
            type: String,
            required: true
        },
        hospitalId: {
            type: String,
            default: "hosp_apex_01"
        },
        hospitalName: {
            type: String,
            default: "ApexCare Super-Specialty Hospital"
        },

        // Target Diagnostic Laboratory
        labDepartment: {
            type: String,
            enum: [
                "Hematology & Pathology",
                "Biochemistry & Metabolic",
                "Radiology & Imaging",
                "Cardiology & Diagnostics",
                "General Clinical Lab"
            ],
            required: true
        },
        urgency: {
            type: String,
            enum: ["ROUTINE", "STAT_URGENT"],
            default: "ROUTINE"
        },
        clinicalIndication: {
            type: String,
            default: ""
        },

        // Tests Requisition & Findings
        tests: [LabTestItemSchema],

        technicianRemarks: {
            type: String,
            default: ""
        },
        technicianName: {
            type: String,
            default: "Clinical Diagnostic Specialist"
        },

        // Lifecycle Status
        status: {
            type: String,
            enum: ["ORDERED", "SAMPLE_COLLECTED", "PROCESSING", "COMPLETED"],
            default: "ORDERED",
            index: true
        },
        orderedAt: {
            type: Date,
            default: Date.now
        },
        completedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("LabOrder", LabOrderSchema);
