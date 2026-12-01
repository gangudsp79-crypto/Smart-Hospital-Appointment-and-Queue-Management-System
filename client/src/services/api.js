// Smart Hospital API Service Layer
import { demoApiRequest } from "./demoApi";

const rawApiBase = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const trimmedBase = rawApiBase.trim().replace(/\/+$/, "");
const API_BASE_URL = trimmedBase.endsWith("/api") ? trimmedBase : `${trimmedBase}/api`;

/**
 * Standard HTTP Request Wrapper with Auth Token injection
 */
export async function apiRequest(endpoint, options = {}) {
    if (import.meta.env.VITE_DEMO_MODE === "true") {
        return demoApiRequest(endpoint, options);
    }

    const patientToken = localStorage.getItem("hospital_patient_token");
    const doctorToken = localStorage.getItem("smart_hospital_doctor_token");
    
    // Use doctor token if calling doctor-specific endpoints or if patient token is not set
    const isDoctorEndpoint = endpoint.includes("/doctors/") || endpoint.includes("/doctor-queue") || endpoint.includes("/labs/order") || endpoint.includes("/pharmacy/prescribe");
    const token = isDoctorEndpoint ? (doctorToken || patientToken) : (patientToken || doctorToken);

    const defaultHeaders = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers
        }
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 401) {
            if (isDoctorEndpoint && !patientToken) {
                localStorage.removeItem("smart_hospital_doctor_token");
                localStorage.removeItem("smart_hospital_doctor_profile");
            } else if (!isDoctorEndpoint) {
                localStorage.removeItem("hospital_patient_token");
                localStorage.removeItem("hospital_patient_user");
            }
        }
        const error = new Error(data.message || `Request failed with status ${response.status}`);
        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}

export default {
    get: (endpoint, options) => apiRequest(endpoint, { ...options, method: "GET" }),
    post: (endpoint, body, options) => apiRequest(endpoint, { ...options, method: "POST", body: JSON.stringify(body) }),
    put: (endpoint, body, options) => apiRequest(endpoint, { ...options, method: "PUT", body: JSON.stringify(body) }),
    delete: (endpoint, options) => apiRequest(endpoint, { ...options, method: "DELETE" })
};
