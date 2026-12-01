import { apiRequest } from "./api";

/**
 * ==============================================================================
 * HOSPITAL FRONTEND SERVICE
 * ==============================================================================
 * Communicates with backend endpoints at /api/hospitals
 */
export const hospitalService = {
    /**
     * Fetch hospitals sorted by proximity to patient coordinates or city/search
     */
    async getNearbyHospitals(params = {}) {
        const query = new URLSearchParams();
        if (params.lat !== undefined && params.lat !== null) query.append("lat", params.lat);
        if (params.lng !== undefined && params.lng !== null) query.append("lng", params.lng);
        if (params.city) query.append("city", params.city);
        if (params.search) query.append("search", params.search);
        if (params.department) query.append("department", params.department);

        const queryString = query.toString() ? `?${query.toString()}` : "";
        const response = await apiRequest(`/hospitals${queryString}`, { method: "GET" });
        return response.data || [];
    },

    /**
     * Fetch single hospital details by ID
     */
    async getHospitalById(hospitalId) {
        const response = await apiRequest(`/hospitals/${hospitalId}`, { method: "GET" });
        return response.data;
    },

    /**
     * Fetch 5-floor architectural blueprint for a hospital
     */
    async getHospitalBlueprint(hospitalId) {
        const response = await apiRequest(`/hospitals/${hospitalId}/blueprint`, { method: "GET" });
        return response.data;
    }
};

export default hospitalService;

