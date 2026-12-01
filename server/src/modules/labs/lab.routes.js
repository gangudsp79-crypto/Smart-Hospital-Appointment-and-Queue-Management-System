const express = require("express");
const labController = require("./lab.controller");
const authMiddleware = require("../../middleware/authMiddleware");

const router = express.Router();

// Public / Technician / Doctor endpoints
router.get("/catalog", labController.getTestCatalog);
router.get("/pending", labController.getPendingOrders);
router.post("/:id/results", labController.submitResults);

// Doctor ordering endpoint (with auth if provided)
router.post("/order", (req, res, next) => {
    if (req.headers.authorization) {
        return authMiddleware(req, res, next);
    }
    // Dev simulation fallback
    req.user = {
        id: "doc_101",
        name: "Dr. Sarah Jenkins, MD, FACC",
        role: "doctor"
    };
    next();
}, labController.orderLabTests);

// Patient history endpoint (strictly authenticated and isolated)
router.get("/patient-history", authMiddleware, labController.getPatientHistory);

module.exports = router;
