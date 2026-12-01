import { apiRequest } from "./api";

const TOKEN_KEY = "hospital_patient_token";
const USER_KEY = "hospital_patient_user";

export const authService = {
    /**
     * Authenticate Patient using Google ID Token
     */
    async loginWithGoogle(credential) {
        const response = await apiRequest("/auth/google", {
            method: "POST",
            body: JSON.stringify({ credential })
        });

        if (response.token && response.user) {
            localStorage.setItem(TOKEN_KEY, response.token);
            localStorage.setItem(USER_KEY, JSON.stringify(response.user));
        }

        return response;
    },

    /**
     * Demo Patient login for instant UI testing & review
     */
    async loginDemo() {
        const response = await apiRequest("/auth/demo", {
            method: "POST"
        });

        if (response.token && response.user) {
            localStorage.setItem(TOKEN_KEY, response.token);
            localStorage.setItem(USER_KEY, JSON.stringify(response.user));
        }

        return response;
    },

    /**
     * Fetch authenticated patient profile
     */
    async getCurrentPatient() {
        return await apiRequest("/auth/me", { method: "GET" });
    },

    /**
     * Fetch patient dashboard details (live queue, ward info, alerts)
     */
    async getPatientDashboard() {
        return await apiRequest("/patient/dashboard", { method: "GET" });
    },

    /**
     * Terminate Patient Session
     */
    async logout() {
        try {
            await apiRequest("/auth/logout", { method: "POST" });
        } catch (e) {
            console.warn("Logout API notice:", e);
        } finally {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
        }
    },

    getToken() {
        return localStorage.getItem(TOKEN_KEY);
    },

    getStoredUser() {
        try {
            const raw = localStorage.getItem(USER_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }
};

export default authService;
