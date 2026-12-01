/**
 * ==============================================================================
 * PATIENT NOTIFICATION MODEL (Mongoose Schema)
 * ==============================================================================
 * Purpose: Tracks real-time telemetry alerts sent to the patient:
 * 1. QUEUE_10MIN_ALERT: Sent ~10 mins before consultation based on queue estimation.
 * 2. LAB_ORDERED: Sent when doctor requests lab tests online.
 * 3. LAB_COMPLETED: Sent when lab returns report back to doctor.
 * 4. PRESCRIPTION_SENT: Sent when doctor transmits e-prescription to pharmacy.
 * 5. PHARMACY_READY: Sent when pharmacy has tablets packaged and ready at counter (Project End Point).
 */

const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
    {
        patientId: {
            type: String,
            required: true,
            index: true
        },
        appointmentId: {
            type: String,
            default: ""
        },
        type: {
            type: String,
            enum: [
                "QUEUE_10MIN_ALERT",
                "LAB_ORDERED",
                "LAB_COMPLETED",
                "PRESCRIPTION_SENT",
                "PHARMACY_READY",
                "GENERAL"
            ],
            required: true
        },
        title: {
            type: String,
            required: true
        },
        message: {
            type: String,
            required: true
        },
        metadata: {
            tokenNumber: { type: String, default: "" },
            roomNumber: { type: String, default: "" },
            doctorName: { type: String, default: "" },
            counterNumber: { type: String, default: "" },
            estimatedWaitMinutes: { type: Number, default: 0 },
            labDepartment: { type: String, default: "" }
        },
        isRead: {
            type: Boolean,
            default: false
        },
        priority: {
            type: String,
            enum: ["HIGH", "MEDIUM", "LOW"],
            default: "HIGH"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Notification", NotificationSchema);
