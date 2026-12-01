/**
 * ==============================================================================
 * HOSPITAL MODEL (Mongoose Schema)
 * ==============================================================================
 * Purpose: Defines the schema and data structure for hospitals in the system.
 * Contains location coordinates (latitude, longitude), departments, emergency
 * bed availability, and contact numbers for patient discovery.
 */

const mongoose = require("mongoose");

const HospitalSchema = new mongoose.Schema(
    {
        _id: {
            type: String
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        tagline: {
            type: String,
            default: "Multi-Specialty Healthcare & Emergency Center"
        },
        city: {
            type: String,
            required: true,
            index: true
        },
        address: {
            type: String,
            required: true
        },
        coordinates: {
            lat: { type: Number, required: true },
            lng: { type: Number, required: true }
        },
        phone: {
            type: String,
            required: true
        },
        emergencyPhone: {
            type: String,
            default: "108"
        },
        rating: {
            type: Number,
            default: 4.8,
            min: 1,
            max: 5
        },
        totalReviews: {
            type: Number,
            default: 850
        },
        emergencyBedsAvailable: {
            type: Number,
            default: 15
        },
        departments: [
            {
                type: String,
                trim: true
            }
        ],
        imageUrl: {
            type: String,
            default: "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=600&q=80"
        },
        averageWaitTimeMin: {
            type: Number,
            default: 12
        },
        blueprint: {
            wing: { type: String, default: "Main Wing" },
            floorsCount: { type: Number, default: 5 },
            floors: [
                {
                    floorNumber: { type: Number, required: true },
                    floorName: { type: String, required: true },
                    department: { type: String, required: true },
                    description: { type: String },
                    colorTheme: { type: String, default: "blue" },
                    rooms: [
                        {
                            roomNumber: { type: String, required: true },
                            roomName: { type: String, required: true },
                            roomType: { type: String, default: "DOCTOR_CONSULTATION" },
                            doctorId: { type: String },
                            doctorName: { type: String }
                        }
                    ]
                }
            ]
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Hospital", HospitalSchema);

