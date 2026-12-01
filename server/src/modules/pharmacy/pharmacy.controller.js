const pharmacyService = require("./pharmacy.service");

/**
 * POST /api/pharmacy/prescribe
 * Doctor creates digital prescription and dispatches to pharmacy online
 */
const prescribeMedications = async (req, res, next) => {
    try {
        const doctorUser = req.user || { name: "Dr. Sarah Jenkins, MD, FACC", id: "doc_101" };
        const prescription = await pharmacyService.createPrescription(doctorUser, req.body);
        return res.status(201).json({
            success: true,
            message: "Prescription successfully transmitted online to Central Hospital Pharmacy",
            data: prescription
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/pharmacy/queue
 * Pharmacist views incoming online prescription queue
 */
const getPharmacyQueue = async (req, res, next) => {
    try {
        const { hospitalId } = req.query;
        const queue = await pharmacyService.getPharmacyQueue(hospitalId);
        return res.status(200).json({
            success: true,
            count: queue.length,
            data: queue
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/pharmacy/:id/prepare
 * Pharmacist starts packaging tablets
 */
const preparePrescription = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updated = await pharmacyService.markPrescriptionPreparing(id);
        return res.status(200).json({
            success: true,
            message: "Medication packaging started",
            data: updated
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/pharmacy/:id/ready
 * Pharmacist marks prescription packaged, assigns counter, and dispatches ready alert to patient
 * === THIS IS THE END POINT OF THE PROJECT ===
 */
const markReadyAndNotify = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { counterNumber } = req.body;
        const result = await pharmacyService.markPrescriptionReady(id, counterNumber);
        return res.status(200).json({
            success: true,
            message: `Prescription is READY! Real-time pickup notification sent to patient for ${counterNumber}. (Project End Point Reached)`,
            data: result.prescription,
            notification: result.notification
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/pharmacy/:id/dispense
 * Handover confirmation
 */
const markDispensed = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updated = await pharmacyService.markPrescriptionDispensed(id);
        return res.status(200).json({
            success: true,
            message: "Medications handed over. Patient consultation cycle completed.",
            data: updated
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/pharmacy/patient-prescriptions
 * Scoped strictly to requesting patient
 */
const getPatientPrescriptions = async (req, res, next) => {
    try {
        const patientId = req.user._id || req.user.id;
        const list = await pharmacyService.getPatientPrescriptions(patientId);
        return res.status(200).json({
            success: true,
            count: list.length,
            data: list
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/pharmacy/medication-presets
 */
const getPresets = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: pharmacyService.COMMON_MEDICATIONS_PRESETS
    });
};

module.exports = {
    prescribeMedications,
    getPharmacyQueue,
    preparePrescription,
    markReadyAndNotify,
    markDispensed,
    getPatientPrescriptions,
    getPresets
};
