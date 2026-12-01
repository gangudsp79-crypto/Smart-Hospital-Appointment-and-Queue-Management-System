const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../patients/patient.model");
const { verifyGoogleIdToken } = require("../../config/google");

// In-memory cache for patients when running in local dev / without active MongoDB
const IN_MEMORY_USERS = {};

const getInMemoryUser = (userId) => {
    if (!userId) return null;
    return IN_MEMORY_USERS[userId.toString()] || null;
};

const setInMemoryUser = (userId, userData) => {
    if (!userId) return;
    IN_MEMORY_USERS[userId.toString()] = {
        ...IN_MEMORY_USERS[userId.toString()],
        ...userData
    };
    return IN_MEMORY_USERS[userId.toString()];
};

const generateJwtToken = (user) => {
    const secret = process.env.JWT_SECRET || "smart_hospital_patient_auth_secret_key_2026_secure";
    const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
    
    return jwt.sign(
        {
            id: user._id || user.id,
            email: user.email,
            role: user.role || "patient",
            name: user.name
        },
        secret,
        { expiresIn }
    );
};

/**
 * Handle Google OAuth authentication
 */
const authenticateGoogleUser = async (credential) => {
    if (!credential) {
        throw new Error("Missing Google authentication credential token");
    }

    // 1. Verify Google ID token
    const googleProfile = await verifyGoogleIdToken(credential);
    const { sub, email, name, picture } = googleProfile;

    // Check if Mongo is connected
    const isMongoReady = mongoose.connection.readyState === 1;

    let user;
    if (isMongoReady) {
        user = await User.findOne({ $or: [{ googleId: sub }, { email }] });

        if (!user) {
            // Register new patient
            user = await User.create({
                googleId: sub,
                name: name || "Verified Patient",
                email: email.toLowerCase(),
                profilePicture: picture || "",
                role: "patient",
                isVerified: true,
                lastLoginAt: new Date(),
                activeQueueToken: {
                    tokenNumber: `A-${Math.floor(100 + Math.random() * 899)}`,
                    department: "General Medicine / OPD Room 102",
                    doctorName: "Dr. Sarah Jenkins, MD",
                    roomNumber: "Room 102 (First Floor)",
                    currentTokenInRoom: "A-101",
                    estimatedWaitMinutes: 12,
                    status: "CALLING_SOON",
                    assignedAt: new Date()
                }
            });
            console.log(`[Auth] Registered new patient: ${user.name} (${user.medicalRecordNumber})`);
        } else {
            // Update profile
            user.lastLoginAt = new Date();
            if (picture && user.profilePicture !== picture) {
                user.profilePicture = picture;
            }
            if (!user.googleId) {
                user.googleId = sub;
            }
            await user.save();
            console.log(`[Auth] Patient signed in: ${user.name} (${user.medicalRecordNumber})`);
        }
    } else {
        // In-memory fallback if MongoDB connection is not active yet
        user = {
            _id: "demo_patient_id_" + sub.slice(-6),
            googleId: sub,
            name: name || "Verified Patient",
            email: email.toLowerCase(),
            profilePicture: picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
            role: "patient",
            medicalRecordNumber: `MRN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
            bloodGroup: "O+",
            emergencyContact: { name: "David Miller", phone: "+1 (555) 234-5678", relation: "Spouse" },
            activeQueueToken: {
                tokenNumber: "A-104",
                department: "Cardiology OPD / Room 204",
                doctorName: "Dr. Sarah Jenkins, MD, FACC",
                roomNumber: "Room 204 (2nd Floor)",
                currentTokenInRoom: "A-102",
                estimatedWaitMinutes: 10,
                status: "CALLING_SOON",
                assignedAt: new Date()
            },
            isVerified: true,
            lastLoginAt: new Date()
        };
    }

    const token = generateJwtToken(user);
    setInMemoryUser(user._id || user.id, user);
    return { user, token };
};

/**
 * Instant Demo Patient Login for UI testing & evaluation
 */
const authenticateDemoPatient = async () => {
    const isMongoReady = mongoose.connection.readyState === 1;
    let user;

    if (isMongoReady) {
        user = await User.findOne({ email: "patient.demo@smarthospital.org" });
        if (!user) {
            user = await User.create({
                googleId: "google_demo_patient_1001",
                name: "Robert Evans (Demo Patient)",
                email: "patient.demo@smarthospital.org",
                profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
                role: "patient",
                medicalRecordNumber: `MRN-${new Date().getFullYear()}-772819`,
                bloodGroup: "B+",
                phoneNumber: "+1 (555) 438-9902",
                emergencyContact: { name: "Eleanor Evans", phone: "+1 (555) 991-2300", relation: "Spouse" },
                activeQueueToken: null,
                lastLoginAt: new Date()
            });
        }
    } else {
        user = {
            _id: "demo_patient_robert_evans",
            googleId: "google_demo_patient_1001",
            name: "Robert Evans (Demo Patient)",
            email: "patient.demo@smarthospital.org",
            profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
            role: "patient",
            medicalRecordNumber: `MRN-${new Date().getFullYear()}-772819`,
            bloodGroup: "B+",
            phoneNumber: "+1 (555) 438-9902",
            emergencyContact: { name: "Eleanor Evans", phone: "+1 (555) 991-2300", relation: "Spouse" },
            activeQueueToken: null,
            isVerified: true,
            lastLoginAt: new Date()
        };
    }

    const token = generateJwtToken(user);
    setInMemoryUser(user._id || user.id, user);
    return { user, token };
};

module.exports = {
    authenticateGoogleUser,
    authenticateDemoPatient,
    generateJwtToken,
    getInMemoryUser,
    setInMemoryUser,
    IN_MEMORY_USERS
};
