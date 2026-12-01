/**
 * ==============================================================================
 * APPOINTMENT CONTROLLER LAYER
 * ==============================================================================
 * Purpose: Handles HTTP requests for booking appointments, retrieving patient
 * appointment history, doctor OPD queue management, queue advancement, and
 * clinical examination reports.
 */

const appointmentService = require("./appointment.service");

/**
 * POST /api/appointments/book
 * Body: { hospitalId, doctorId, symptomsDescription, patientName, patientAge, patientGender, patientPhone, bloodGroup, slotDate }
 */
async function bookAppointment(req, res, next) {
    try {
        const patientUser = req.user;
        const result = await appointmentService.bookAppointment(patientUser, req.body);

        return res.status(201).json({
            success: true,
            message: `Appointment booked successfully! Your OPD Token is ${result.appointment.tokenNumber}`,
            data: result.appointment,
            activeQueueToken: result.activeQueueToken
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/appointments/my-appointments
 */
async function getMyAppointments(req, res, next) {
    try {
        const patientId = req.user._id || req.user.id;
        const appointments = await appointmentService.getPatientAppointments(patientId);

        return res.status(200).json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/appointments/doctor-queue/:doctorId
 */
async function getDoctorQueue(req, res, next) {
    try {
        const { doctorId } = req.params;
        const queue = await appointmentService.getDoctorQueue(doctorId);
        return res.status(200).json({
            success: true,
            count: queue.length,
            data: queue
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/appointments/doctor-queue/:doctorId/advance
 * Advances doctor room token and triggers 10-Minute alerts for upcoming patients
 */
async function advanceDoctorQueue(req, res, next) {
    try {
        const { doctorId } = req.params;
        const { nextTokenNumber } = req.body;
        const result = await appointmentService.advanceDoctorQueue(doctorId, nextTokenNumber);
        return res.status(200).json({
            success: true,
            message: `Queue advanced to ${result.currentTokenInRoom}. 10-minute notifications dispatched for eligible tokens.`,
            data: result
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/appointments/:id/consultation
 * Doctor records clinical examination notes & diagnosis
 */
async function submitConsultationReport(req, res, next) {
    try {
        const { id } = req.params;
        const appointment = await appointmentService.recordConsultation(id, req.body);
        return res.status(200).json({
            success: true,
            message: "Clinical consultation report recorded successfully",
            data: appointment
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/appointments/:id/cancel
 */
async function cancelAppointment(req, res, next) {
    try {
        const { id } = req.params;
        const patientId = req.user ? (req.user._id || req.user.id) : null;
        const result = await appointmentService.cancelAppointment(patientId, id);
        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    bookAppointment,
    getMyAppointments,
    getDoctorQueue,
    advanceDoctorQueue,
    submitConsultationReport,
    cancelAppointment
};

