/**
 * ==============================================================================
 * DOCTOR ROUTES
 * ==============================================================================
 * Routes mounted at: /api/doctors
 */

const express = require("express");
const doctorController = require("./doctor.controller");

const router = express.Router();

// Doctor Mobile & OTP Authentication Routes
router.post("/auth/send-otp", doctorController.sendDoctorOtp);
router.post("/auth/verify-otp", doctorController.verifyDoctorOtp);

// Doctor Ready / Not Ready (ON/OFF) Toggle (supports PATCH, POST, PUT)
router.patch("/:id/toggle-ready", doctorController.toggleDoctorReady);
router.post("/:id/toggle-ready", doctorController.toggleDoctorReady);
router.put("/:id/toggle-ready", doctorController.toggleDoctorReady);

// Doctor Roster Reference
router.get("/roster", doctorController.getDoctorRoster);

// GET /api/doctors/common-symptoms -> Quick symptom buttons for UI
router.get("/common-symptoms", doctorController.getCommonSymptoms);

// POST /api/doctors/match-symptoms -> Intelligent disease & doctor triage
router.post("/match-symptoms", doctorController.matchDoctorsBySymptoms);

// GET /api/doctors -> List doctors with optional query filters
router.get("/", doctorController.getDoctors);

// GET /api/doctors/:id -> Doctor profile details
router.get("/:id", doctorController.getDoctorDetails);

module.exports = router;


