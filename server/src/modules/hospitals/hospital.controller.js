/**
 * ==============================================================================
 * HOSPITAL CONTROLLER LAYER
 * ==============================================================================
 * Purpose: Handles HTTP request/response for hospitals discovery and lookup.
 * Validates query parameters and returns clean JSON responses.
 */

const hospitalService = require("./hospital.service");

/**
 * GET /api/hospitals
 * Query Params: ?lat=40.71&lng=-74.00&city=Downtown&search=heart
 */
async function getNearbyHospitals(req, res, next) {
    try {
        const { lat, lng, city, search, department } = req.query;

        const hospitals = await hospitalService.getNearbyHospitals({
            lat,
            lng,
            city,
            search,
            department
        });

        return res.status(200).json({
            success: true,
            count: hospitals.length,
            userLocationProvided: Boolean(lat && lng),
            data: hospitals
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/hospitals/:id
 */
async function getHospitalDetails(req, res, next) {
    try {
        const { id } = req.params;
        const hospital = await hospitalService.getHospitalById(id);

        if (!hospital) {
            return res.status(404).json({
                success: false,
                message: `Hospital with ID '${id}' not found.`
            });
        }

        return res.status(200).json({
            success: true,
            data: hospital
        });
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/hospitals/:id/blueprint
 */
async function getHospitalBlueprint(req, res, next) {
    try {
        const { id } = req.params;
        const blueprint = await hospitalService.getHospitalBlueprint(id);

        if (!blueprint) {
            return res.status(404).json({
                success: false,
                message: `Blueprint for hospital with ID '${id}' not found.`
            });
        }

        return res.status(200).json({
            success: true,
            data: blueprint
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getNearbyHospitals,
    getHospitalDetails,
    getHospitalBlueprint
};

