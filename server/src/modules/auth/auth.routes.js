const express = require("express");
const authController = require("./auth.controller");
const authMiddleware = require("../../middleware/authMiddleware");

const router = express.Router();

// Google OAuth verification endpoint
router.post("/google", authController.handleGoogleLogin);

// Instant Demo Patient login endpoint (for quick evaluation)
router.post("/demo", authController.handleDemoLogin);
router.post("/demo-patient", authController.handleDemoLogin);

// Current authenticated patient profile
router.get("/me", authMiddleware, authController.getCurrentUser);

// Patient session logout
router.post("/logout", authController.handleLogout);

module.exports = router;
