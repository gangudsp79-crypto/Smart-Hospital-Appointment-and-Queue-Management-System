const mongoose = require("mongoose");

const PatientSchema = new mongoose.Schema(
    {
        googleId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        profilePicture: {
            type: String,
            default: ""
        },
        role: {
            type: String,
            enum: ["patient", "doctor", "admin", "laboratory", "pharmacy"],
            default: "patient"
        },
        medicalRecordNumber: {
            type: String,
            unique: true,
            index: true,
            default: () => `MRN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`
        },
        phoneNumber: {
            type: String,
            default: ""
        },
        bloodGroup: {
            type: String,
            enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"],
            default: "Unknown"
        },
        emergencyContact: {
            name: { type: String, default: "" },
            phone: { type: String, default: "" },
            relation: { type: String, default: "" }
        },
        activeQueueToken: {
            tokenNumber: { type: String, default: "A-104" },
            department: { type: String, default: "General Medicine / OPD Room 102" },
            doctorName: { type: String, default: "Dr. Sarah Jenkins, MD" },
            roomNumber: { type: String, default: "Room 102 (First Floor)" },
            currentTokenInRoom: { type: String, default: "A-101" },
            estimatedWaitMinutes: { type: Number, default: 12 },
            status: { 
                type: String, 
                enum: ["WAITING", "CALLING_SOON", "IN_CONSULTATION", "COMPLETED", "CANCELLED"], 
                default: "WAITING" 
            },
            assignedAt: { type: Date, default: Date.now }
        },
        notificationPreferences: {
            sms: { type: Boolean, default: true },
            email: { type: Boolean, default: true },
            queueTenMinuteAlert: { type: Boolean, default: true }
        },
        isVerified: {
            type: Boolean,
            default: true
        },
        lastLoginAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", PatientSchema);
