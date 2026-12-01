/**
 * ==============================================================================
 * DOCTOR CONTROLLER LAYER
 * ==============================================================================
 * Purpose: Handles HTTP requests for doctor listing, symptom-based matching,
 * and profile retrieval.
 */

const doctorService = require("./doctor.service");
const symptomMatcher = require("./symptomMatcher.service");

/**
 * GET /api/doctors
 * Query: ?hospitalId=...&department=...&symptoms=...
 */
async function getDoctors(req, res, next) {
    try {
        const { hospitalId, department, symptoms } = req.query;

        const result = await doctorService.matchDoctorsForPatient({
            hospitalId,
            department,
            symptoms
        });

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/doctors/match-symptoms
 * Body: { symptoms: "chest pain and shortness of breath", hospitalId: "hosp_apex_central" }
 */
async function matchDoctorsBySymptoms(req, res, next) {
    try {
        const { symptoms, hospitalId, department } = req.body;

        const result = await doctorService.matchDoctorsForPatient({
            hospitalId,
            symptoms,
            department
        });

        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/doctors/common-symptoms
 * Returns quick symptom chips for UI display
 */
function getCommonSymptoms(req, res) {
    return res.status(200).json({
        success: true,
        data: symptomMatcher.COMMON_SYMPTOM_OPTIONS
    });
}

/**
 * GET /api/doctors/:id
 */
async function getDoctorDetails(req, res, next) {
    try {
        const { id } = req.params;
        const doctor = await doctorService.getDoctorById(id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: `Doctor with ID '${id}' not found.`
            });
        }

        return res.status(200).json({
            success: true,
            data: doctor
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/doctors/auth/send-otp
 * Body: { hospitalId, mobileNumber }
 */
async function sendDoctorOtp(req, res, next) {
    try {
        const { hospitalId, mobileNumber } = req.body;
        const result = await doctorService.sendDoctorOtp({ hospitalId, mobileNumber });
        return res.status(200).json(result);
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
}

/**
 * POST /api/doctors/auth/verify-otp
 * Body: { hospitalId, mobileNumber, otp }
 */
async function verifyDoctorOtp(req, res, next) {
    try {
        const { hospitalId, mobileNumber, otp } = req.body;
        const result = await doctorService.verifyDoctorOtp({ hospitalId, mobileNumber, otp });
        return res.status(200).json(result);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }
}

/**
 * PATCH /api/doctors/:id/toggle-ready
 * Body: { isReady: boolean }
 */
async function toggleDoctorReady(req, res, next) {
    try {
        const { id } = req.params;
        const { isReady } = req.body;
        const result = await doctorService.toggleDoctorReady(id, isReady);
        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/doctors/roster
 * Returns all verified doctors with phone numbers and timings for easy reference
 */
async function getDoctorRoster(req, res, next) {
    try {
        const { hospitalId } = req.query;
        let doctors = doctorService.DEFAULT_DOCTORS;
        if (hospitalId) {
            const hClean = hospitalId.trim().toLowerCase();
            doctors = doctors.filter(d => 
                (d.hospitalId && d.hospitalId.toLowerCase().includes(hClean)) ||
                (d.hospitalName && d.hospitalName.toLowerCase().includes(hClean)) ||
                hClean.includes(d.hospitalId ? d.hospitalId.toLowerCase() : "")
            );
        }
        return res.status(200).json({
            success: true,
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getDoctors,
    matchDoctorsBySymptoms,
    getCommonSymptoms,
    getDoctorDetails,
    sendDoctorOtp,
    verifyDoctorOtp,
    toggleDoctorReady,
    getDoctorRoster
};


