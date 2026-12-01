const express = require("express");
const authMiddleware = require("../../middleware/authMiddleware");
const appointmentService = require("../appointments/appointment.service");
const labService = require("../labs/lab.service");
const pharmacyService = require("../pharmacy/pharmacy.service");
const notificationService = require("../notifications/notification.service");

const router = express.Router();

/**
 * GET /api/patient/dashboard
 * Returns patient's live queue status, upcoming appointments, and ward information
 */
router.get("/dashboard", authMiddleware, async (req, res, next) => {
    try {
        const patient = req.user;
        const patientId = (patient._id || patient.id).toString();
        
        // Fetch real-time appointments for this patient (strictly isolated)
        const appointments = await appointmentService.getPatientAppointments(patientId);

        // If the patient has a recent confirmed appointment, use it for the active token
        let activeToken = patient.activeQueueToken;
        if (appointments.length > 0) {
            const latest = appointments[0];
            activeToken = {
                tokenNumber: latest.tokenNumber,
                department: `${latest.department} / ${latest.roomNumber}`,
                doctorName: latest.doctorName,
                roomNumber: latest.roomNumber,
                currentTokenInRoom: latest.currentTokenInRoom,
                estimatedWaitMinutes: latest.estimatedWaitMinutes,
                status: latest.status,
                hospitalName: latest.hospitalName,
                symptoms: latest.symptomsDescription,
                consultationReport: latest.consultationReport,
                labOrderSummary: latest.labOrderSummary,
                prescriptionSummary: latest.prescriptionSummary
            };
        }

        if (!activeToken) {
            activeToken = {
                tokenNumber: "GM-25",
                department: "General Medicine / Room A-301",
                doctorName: "Dr. Rajesh Gowda, MBBS, MD",
                roomNumber: "Room A-301 (3rd Floor, Block A)",
                currentTokenInRoom: "GM-22",
                estimatedWaitMinutes: 8,
                status: "CALLING_SOON",
                hospitalName: "Apollo BGS Hospital, Mysuru"
            };
        }

        const waitMinutes = activeToken.estimatedWaitMinutes !== undefined ? activeToken.estimatedWaitMinutes : 8;

        // Fetch patient notifications
        const notifications = await notificationService.getNotificationsForPatient(patientId);
        const unreadCount = notifications.filter(n => !n.isRead).length;

        return res.status(200).json({
            success: true,
            patient: {
                id: patient._id || patient.id,
                name: patient.name,
                email: patient.email,
                profilePicture: patient.profilePicture,
                medicalRecordNumber: patient.medicalRecordNumber,
                bloodGroup: patient.bloodGroup || "O+",
                activeQueueToken: activeToken,
                emergencyContact: patient.emergencyContact
            },
            appointments,
            notifications,
            unreadNotificationsCount: unreadCount,
            queueAlert: {
                isTenMinuteAlertActive: waitMinutes <= 10 && waitMinutes >= 0,
                alertMessage: `🔔 Alert: Your token ${activeToken.tokenNumber} is expected in approximately ${waitMinutes} minutes at ${activeToken.roomNumber}. Please be seated outside room.`,
                tokenAheadCount: Math.max(0, Math.round(waitMinutes / 5))
            },
            hospitalNotices: [
                { id: 1, title: "Cardiology OPD Live", message: "Dr. Sarah Jenkins is attending Token in Room 204." },
                { id: 2, title: "Pharmacy Fast-Track", message: "Online E-Prescriptions ready at Counter 2 - Express Pickup." },
                { id: 3, title: "Central Diagnostic Lab", message: "Digital test results transmitted directly to doctor desks." }
            ]
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/patient/medical-records
 * STRICT DATA ISOLATION: Fetches complete consolidated clinical health record
 * for the authenticated patient ONLY. Zero cross-patient leakage.
 */
router.get("/medical-records", authMiddleware, async (req, res, next) => {
    try {
        const patientId = (req.user._id || req.user.id).toString();

        // 1. Patient Appointments & Doctor Consultation Reports
        const appointments = await appointmentService.getPatientAppointments(patientId);

        // 2. Patient Diagnostic Lab Test Orders & Numerical Results
        const labOrders = await labService.getPatientLabOrders(patientId);

        // 3. Patient E-Prescriptions & Pharmacy Pickup Receipts
        const prescriptions = await pharmacyService.getPatientPrescriptions(patientId);

        return res.status(200).json({
            success: true,
            patientMRN: req.user.medicalRecordNumber,
            patientName: req.user.name,
            records: {
                consultations: appointments.map(apt => ({
                    appointmentId: apt._id || apt.id,
                    tokenNumber: apt.tokenNumber,
                    date: apt.createdAt || apt.slotTime,
                    doctorName: apt.doctorName,
                    department: apt.department,
                    roomNumber: apt.roomNumber,
                    symptoms: apt.symptomsDescription,
                    status: apt.status,
                    consultationReport: apt.consultationReport || null
                })),
                labOrders,
                prescriptions
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/patient/notifications
 */
router.get("/notifications", authMiddleware, async (req, res, next) => {
    try {
        const patientId = (req.user._id || req.user.id).toString();
        const notifications = await notificationService.getNotificationsForPatient(patientId);
        return res.status(200).json({
            success: true,
            count: notifications.length,
            data: notifications
        });
    } catch (error) {
        next(error);
    }
});

/**
 * POST /api/patient/notifications/:id/read
 */
router.post("/notifications/:id/read", authMiddleware, async (req, res, next) => {
    try {
        const { id } = req.params;
        await notificationService.markNotificationAsRead(id);
        return res.status(200).json({
            success: true,
            message: "Notification marked as read"
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
