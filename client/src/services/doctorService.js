import { apiRequest } from "./api";

/**
 * ==============================================================================
 * DOCTOR & SYMPTOM TRIAGE SERVICE
 * ==============================================================================
 * Handles symptom-to-specialist matching and doctor discovery.
 */
export const doctorService = {
    /**
     * Get list of quick selectable symptom chips
     */
    async getCommonSymptoms() {
        const response = await apiRequest("/doctors/common-symptoms", { method: "GET" });
        return response.data || [];
    },

    /**
     * Algorithmic triage: Send patient symptoms & disease to get matched doctors
     */
    async matchDoctors({ symptoms, hospitalId, department }) {
        const response = await apiRequest("/doctors/match-symptoms", {
            method: "POST",
            body: JSON.stringify({ symptoms, hospitalId, department })
        });
        return response;
    },

    /**
     * Fetch all doctors with optional filters
     */
    async getDoctors(params = {}) {
        const query = new URLSearchParams();
        if (params.hospitalId) query.append("hospitalId", params.hospitalId);
        if (params.department) query.append("department", params.department);
        if (params.symptoms) query.append("symptoms", params.symptoms);

        const queryString = query.toString() ? `?${query.toString()}` : "";
        const response = await apiRequest(`/doctors${queryString}`, { method: "GET" });
        return response;
    },

    /**
     * Fetch single doctor profile
     */
    async getDoctorById(doctorId) {
        const response = await apiRequest(`/doctors/${doctorId}`, { method: "GET" });
        return response.data;
    },

    /**
     * Doctor Auth: Send OTP with Hospital Affiliation Verification
     */
    async sendDoctorOtp({ hospitalId, mobileNumber }) {
        return await apiRequest("/doctors/auth/send-otp", {
            method: "POST",
            body: JSON.stringify({ hospitalId, mobileNumber })
        });
    },

    /**
     * Doctor Auth: Verify OTP and Obtain Doctor Session Token
     */
    async verifyDoctorOtp({ hospitalId, mobileNumber, otp }) {
        return await apiRequest("/doctors/auth/verify-otp", {
            method: "POST",
            body: JSON.stringify({ hospitalId, mobileNumber, otp })
        });
    },

    /**
     * Doctor Availability: Toggle ON / OFF (Ready vs Off-Duty / Absent)
     */
    async toggleDoctorReady(doctorId, isReady) {
        return await apiRequest(`/doctors/${doctorId}/toggle-ready`, {
            method: "PATCH",
            body: JSON.stringify({ isReady })
        });
    },

    /**
     * Get list of verified doctors with phone numbers and timings for quick testing reference
     */
    async getDoctorRoster(hospitalId = "") {
        const query = hospitalId ? `?hospitalId=${encodeURIComponent(hospitalId)}` : "";
        const res = await apiRequest(`/doctors/roster${query}`, { method: "GET" });
        return res.data || [];
    }
};

export default doctorService;
