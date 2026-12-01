/**
 * ==============================================================================
 * HOSPITAL ROUTES
 * ==============================================================================
 * Routes mounted at: /api/hospitals
 */

const express = require("express");
const hospitalController = require("./hospital.controller");

const router = express.Router();

// GET /api/hospitals -> Discover hospitals nearby
router.get("/", hospitalController.getNearbyHospitals);

// GET /api/hospitals/:id/blueprint -> Get architectural 5-floor blueprint
router.get("/:id/blueprint", hospitalController.getHospitalBlueprint);

// GET /api/hospitals/:id -> Get specific hospital details
router.get("/:id", hospitalController.getHospitalDetails);

module.exports = router;

