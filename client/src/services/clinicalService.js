import { apiRequest } from "./api";

/**
 * ==============================================================================
 * CLINICAL & HOSPITAL WORKFLOW SERVICE
 * ==============================================================================
 * Covers: Doctor OPD Queue, Online Diagnostic Lab Orders, E-Prescriptions,
 * Pharmacy Fulfillment & Ready Notifications, and Consolidated Patient Records.
 */
export const clinicalService = {
    // --------------------------------------------------------------------------
    // 1. DOCTOR OPD QUEUE & CONSULTATIONS
    // --------------------------------------------------------------------------
    async getDoctorQueue(doctorId = "doc_sarah_jenkins") {
        return await apiRequest(`/appointments/doctor-queue/${doctorId}`, { method: "GET" });
    },

    async advanceDoctorQueue(doctorId = "doc_sarah_jenkins", nextTokenNumber = null) {
        return await apiRequest(`/appointments/doctor-queue/${doctorId}/advance`, {
            method: "POST",
            body: JSON.stringify({ nextTokenNumber })
        });
    },

    async submitConsultationReport(appointmentId, reportData) {
        return await apiRequest(`/appointments/${appointmentId}/consultation`, {
            method: "POST",
            body: JSON.stringify(reportData)
        });
    },

    // --------------------------------------------------------------------------
    // 2. DIAGNOSTIC LAB OPERATIONS
    // --------------------------------------------------------------------------
    async getLabCatalog() {
        return await apiRequest("/labs/catalog", { method: "GET" });
    },

    async orderLabTests(orderData) {
        return await apiRequest("/labs/order", {
            method: "POST",
            body: JSON.stringify(orderData)
        });
    },

    async getPendingLabOrders(department = "All", hospitalId = "") {
        const params = new URLSearchParams();
        if (department && department !== "All") params.append("department", department);
        if (hospitalId) params.append("hospitalId", hospitalId);
        const query = params.toString() ? `?${params.toString()}` : "";
        return await apiRequest(`/labs/pending${query}`, { method: "GET" });
    },

    async submitLabResults(orderId, resultsData) {
        return await apiRequest(`/labs/${orderId}/results`, {
            method: "POST",
            body: JSON.stringify(resultsData)
        });
    },

    // --------------------------------------------------------------------------
    // 3. HOSPITAL PHARMACY & PRESCRIPTIONS
    // --------------------------------------------------------------------------
    async getMedicationPresets() {
        return await apiRequest("/pharmacy/medication-presets", { method: "GET" });
    },

    async prescribeMedications(rxData) {
        return await apiRequest("/pharmacy/prescribe", {
            method: "POST",
            body: JSON.stringify(rxData)
        });
    },

    async getPharmacyQueue(hospitalId = "") {
        const query = hospitalId ? `?hospitalId=${encodeURIComponent(hospitalId)}` : "";
        return await apiRequest(`/pharmacy/queue${query}`, { method: "GET" });
    },

    async preparePrescription(prescriptionId) {
        return await apiRequest(`/pharmacy/${prescriptionId}/prepare`, { method: "POST" });
    },

    /**
     * Mark Ready & Dispatch Notification to Patient (PROJECT END POINT)
     */
    async markPrescriptionReady(prescriptionId, counterNumber = "Counter 2 - Express Dispense") {
        return await apiRequest(`/pharmacy/${prescriptionId}/ready`, {
            method: "POST",
            body: JSON.stringify({ counterNumber })
        });
    },

    async markPrescriptionDispensed(prescriptionId) {
        return await apiRequest(`/pharmacy/${prescriptionId}/dispense`, { method: "POST" });
    },

    // --------------------------------------------------------------------------
    // 4. PATIENT MEDICAL RECORDS & STRICT DATA ISOLATION
    // --------------------------------------------------------------------------
    async getPatientMedicalRecords() {
        return await apiRequest("/patient/medical-records", { method: "GET" });
    },

    async getPatientNotifications() {
        return await apiRequest("/patient/notifications", { method: "GET" });
    },

    async markNotificationRead(notificationId) {
        return await apiRequest(`/patient/notifications/${notificationId}/read`, { method: "POST" });
    }
};

export default clinicalService;
