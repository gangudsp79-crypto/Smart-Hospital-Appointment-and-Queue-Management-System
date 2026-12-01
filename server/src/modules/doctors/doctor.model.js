/**
 * ==============================================================================
 * DOCTOR MODEL (Mongoose Schema)
 * ==============================================================================
 * Purpose: Defines doctor profiles, their medical department, assigned hospital,
 * consultation room, live queue status, and expertise keywords.
 */

const mongoose = require("mongoose");

const DoctorSchema = new mongoose.Schema(
    {
        _id: {
            type: String
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        degrees: {
            type: String,
            required: true,
            default: "MD, MBBS"
        },
        department: {
            type: String,
            required: true,
            index: true
        },
        specialization: {
            type: String,
            required: true
        },
        hospitalId: {
            type: String,
            required: true,
            index: true
        },
        hospitalName: {
            type: String,
            required: true
        },
        roomNumber: {
            type: String,
            required: true
        },
        floorNumber: {
            type: Number,
            required: true,
            default: 1
        },
        wing: {
            type: String,
            default: "Main Wing"
        },
        experienceYears: {
            type: Number,
            default: 10
        },
        consultationFee: {
            type: Number,
            default: 30
        },
        rating: {
            type: Number,
            default: 4.9
        },
        totalReviews: {
            type: Number,
            default: 450
        },
        opdTimings: {
            type: String,
            default: "10:00 AM - 04:00 PM"
        },
        opdStartTime: {
            type: String,
            default: "10:00 AM"
        },
        opdEndTime: {
            type: String,
            default: "04:00 PM"
        },
        startHour: {
            type: Number,
            default: 10
        },
        startMinute: {
            type: Number,
            default: 0
        },
        endHour: {
            type: Number,
            default: 16
        },
        endMinute: {
            type: Number,
            default: 0
        },
        phoneNumber: {
            type: String,
            index: true,
            default: ""
        },
        profileImage: {
            type: String,
            default: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80"
        },
        treatedSymptoms: [
            {
                type: String
            }
        ],
        currentTokenInRoom: {
            type: String,
            default: "A-01"
        },
        nextTokenNumber: {
            type: String,
            default: "A-02"
        },
        currentTokenSeq: {
            type: Number,
            default: 1
        },
        estimatedWaitMinutes: {
            type: Number,
            default: 10
        },
        isAvailableToday: {
            type: Boolean,
            default: true
        },
        isReady: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Doctor", DoctorSchema);

