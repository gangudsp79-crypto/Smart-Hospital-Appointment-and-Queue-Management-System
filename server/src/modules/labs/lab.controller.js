const labService = require("./lab.service");

/**
 * POST /api/labs/order
 * Doctor orders lab tests online
 */
const orderLabTests = async (req, res, next) => {
    try {
        const doctorUser = req.user || { name: "Dr. Sarah Jenkins, MD, FACC", id: "doc_101" };
        const order = await labService.createLabOrder(doctorUser, req.body);
        return res.status(201).json({
            success: true,
            message: `Lab order transmitted successfully to ${order.labDepartment}`,
            data: order
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/labs/pending
 * Lab technician views pending test queue
 */
const getPendingOrders = async (req, res, next) => {
    try {
        const { department, hospitalId } = req.query;
        const orders = await labService.getPendingLabOrders(department, hospitalId);
        return res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/labs/:id/results
 * Lab technician records results and transmits report back to originating doctor
 */
const submitResults = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updated = await labService.submitLabResults(id, req.body);
        return res.status(200).json({
            success: true,
            message: `Lab report approved and returned online to Dr. ${updated.doctorName}`,
            data: updated
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/labs/patient-history
 * Scoped strictly to requesting patient
 */
const getPatientHistory = async (req, res, next) => {
    try {
        const patientId = req.user._id || req.user.id;
        const orders = await labService.getPatientLabOrders(patientId);
        return res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/labs/catalog
 * Standard test catalog
 */
const getTestCatalog = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: labService.DEFAULT_TEST_CATALOG
    });
};

module.exports = {
    orderLabTests,
    getPendingOrders,
    submitResults,
    getPatientHistory,
    getTestCatalog
};
