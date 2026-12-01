const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../modules/patients/patient.model");
const authService = require("../modules/auth/auth.service");

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token missing or invalid format"
            });
        }

        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_SECRET || "smart_hospital_patient_auth_secret_key_2026_secure";
        
        const decoded = jwt.verify(token, secret);
        const resolvedId = decoded.id || decoded.doctorId;
        
        let user = null;
        if (mongoose.connection.readyState === 1) {
            try {
                user = await User.findById(resolvedId).select("-__v");
            } catch (dbErr) {
                user = null;
            }
        }

        if (!user) {
            const inMem = authService.getInMemoryUser(resolvedId);
            user = inMem || {
                _id: resolvedId,
                id: resolvedId,
                email: decoded.email || "patient@example.com",
                role: decoded.role || "patient",
                name: decoded.name || "Hospital Patient",
                medicalRecordNumber: decoded.medicalRecordNumber || "MRN-2026-DEV001",
                bloodGroup: "O+",
                activeQueueToken: null
            };
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Session expired or invalid credentials. Please log in again.",
            error: error.message
        });
    }
};

module.exports = authMiddleware;
