const authService = require("./auth.service");

/**
 * Patient Google Login Controller
 */
const handleGoogleLogin = async (req, res, next) => {
    try {
        const { credential } = req.body;
        
        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Missing Google authentication credential"
            });
        }

        const { user, token } = await authService.authenticateGoogleUser(credential);

        return res.status(200).json({
            success: true,
            message: "Patient authenticated successfully with Google",
            token,
            user
        });
    } catch (error) {
        console.error("[Google Auth Error]:", error);
        return res.status(401).json({
            success: false,
            message: "Google authentication failed",
            error: error.message
        });
    }
};

/**
 * Patient Demo Quick Login Controller (for development & previews)
 */
const handleDemoLogin = async (req, res, next) => {
    try {
        const { user, token } = await authService.authenticateDemoPatient();
        return res.status(200).json({
            success: true,
            message: "Logged in as Demo Patient",
            token,
            user
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to initialize demo patient session",
            error: error.message
        });
    }
};

/**
 * Get Authenticated Patient Profile Controller
 */
const getCurrentUser = async (req, res, next) => {
    try {
        return res.status(200).json({
            success: true,
            user: req.user
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Patient Logout Controller
 */
const handleLogout = async (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Patient session terminated successfully"
    });
};

module.exports = {
    handleGoogleLogin,
    handleDemoLogin,
    getCurrentUser,
    handleLogout
};
