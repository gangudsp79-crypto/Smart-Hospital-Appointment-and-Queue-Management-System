import { apiRequest } from "./api";

/**
 * ==============================================================================
 * APPOINTMENT FRONTEND SERVICE
 * ==============================================================================
 * Handles booking appointments and fetching confirmed tickets.
 */
export const appointmentService = {
    /**
     * Book appointment with matched doctor, generating live OPD Queue Token
     */
    async bookAppointment(appointmentData) {
        const response = await apiRequest("/appointments/book", {
            method: "POST",
            body: JSON.stringify(appointmentData)
        });
        return response;
    },

    /**
     * Fetch all past and active appointments for current patient
     */
    async getMyAppointments() {
        const response = await apiRequest("/appointments/my-appointments", {
            method: "GET"
        });
        return response.data || [];
    },

    /**
     * Cancel an active appointment / token
     */
    async cancelAppointment(appointmentId) {
        return await apiRequest(`/appointments/${appointmentId}/cancel`, {
            method: "POST"
        });
    }
};

export default appointmentService;

