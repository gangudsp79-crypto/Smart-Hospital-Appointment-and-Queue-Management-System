/**
 * ==============================================================================
 * APPOINTMENT ROUTES
 * ==============================================================================
 * Routes mounted at: /api/appointments
 */

const express = require("express");
const appointmentController = require("./appointment.controller");
const authMiddleware = require("../../middleware/authMiddleware");

const router = express.Router();

// Patient Protected Routes
router.post("/book", authMiddleware, appointmentController.bookAppointment);
router.get("/my-appointments", authMiddleware, appointmentController.getMyAppointments);
router.post("/:id/cancel", authMiddleware, appointmentController.cancelAppointment);

// Doctor OPD & Queue Telemetry Routes
router.get("/doctor-queue/:doctorId", appointmentController.getDoctorQueue);
router.post("/doctor-queue/:doctorId/advance", appointmentController.advanceDoctorQueue);
router.post("/:id/consultation", appointmentController.submitConsultationReport);

module.exports = router;

