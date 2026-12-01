const express = require("express");
const pharmacyController = require("./pharmacy.controller");
const authMiddleware = require("../../middleware/authMiddleware");

const router = express.Router();

// Public / Presets / Pharmacist endpoints
router.get("/medication-presets", pharmacyController.getPresets);
router.get("/queue", pharmacyController.getPharmacyQueue);
router.post("/:id/prepare", pharmacyController.preparePrescription);
router.post("/:id/ready", pharmacyController.markReadyAndNotify); // END POINT
router.post("/:id/dispense", pharmacyController.markDispensed);

// Doctor prescribing endpoint
router.post("/prescribe", (req, res, next) => {
    if (req.headers.authorization) {
        return authMiddleware(req, res, next);
    }
    // Simulation fallback
    req.user = {
        id: "doc_101",
        name: "Dr. Sarah Jenkins, MD, FACC",
        role: "doctor"
    };
    next();
}, pharmacyController.prescribeMedications);

// Patient prescriptions list (authenticated and isolated)
router.get("/patient-prescriptions", authMiddleware, pharmacyController.getPatientPrescriptions);

module.exports = router;
