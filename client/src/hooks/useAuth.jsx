import React, { createContext, useContext, useState, useEffect } from "react";
import authService from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    // Patient Session State
    const [user, setUser] = useState(() => authService.getStoredUser());
    const [token, setToken] = useState(() => authService.getToken());

    // Doctor Session State
    const [doctor, setDoctor] = useState(() => {
        try {
            const saved = localStorage.getItem("smart_hospital_doctor_profile");
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    });
    const [doctorToken, setDoctorToken] = useState(() => {
        return localStorage.getItem("smart_hospital_doctor_token") || null;
    });

    // Active Dashboard / Portal Tab: "patient" | "doctor" | "lab" | "pharmacy" | "flow"
    const [activeRole, setActiveRole] = useState(() => {
        const savedDoctor = localStorage.getItem("smart_hospital_doctor_profile");
        const savedPatient = localStorage.getItem("hospital_patient_token");
        if (savedDoctor && !savedPatient) return "doctor";
        return "patient";
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
    const isGoogleConfigured = Boolean(googleClientId && googleClientId.trim() !== "");

    // Verify stored patient session on app mount
    useEffect(() => {
        const verifySession = async () => {
            const storedToken = authService.getToken();
            if (storedToken) {
                try {
                    setIsLoading(true);
                    const response = await authService.getCurrentPatient();
                    if (response.user) {
                        setUser(response.user);
                    }
                } catch (err) {
                    console.warn("Session expired or server unavailable, retaining cached session if available:", err.message);
                } finally {
                    setIsLoading(false);
                }
            }
        };

        verifySession();
    }, []);

    // Patient Logins
    const loginWithGoogle = async (credential) => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await authService.loginWithGoogle(credential);
            setUser(response.user);
            setToken(response.token);
            setActiveRole("patient");
            return response;
        } catch (err) {
            const errorMsg = err.data?.message || err.message || "Failed to authenticate with Google";
            setError(errorMsg);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    const loginDemo = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await authService.loginDemo();
            setUser(response.user);
            setToken(response.token);
            setActiveRole("patient");
            return response;
        } catch (err) {
            const errorMsg = err.data?.message || err.message || "Failed to sign in demo patient";
            setError(errorMsg);
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    // Separate Patient Logout
    const logoutPatient = async () => {
        setIsLoading(true);
        try {
            await authService.logout();
        } catch (e) {
            // ignore network issues on logout
        } finally {
            localStorage.removeItem("hospital_patient_token");
            localStorage.removeItem("hospital_patient_user");
            setUser(null);
            setToken(null);
            setError(null);
            setIsLoading(false);
        }
    };

    // Doctor Login handler
    const loginDoctor = (doctorData, tokenStr) => {
        setDoctor(doctorData);
        setDoctorToken(tokenStr || "");
        if (tokenStr) {
            localStorage.setItem("smart_hospital_doctor_token", tokenStr);
        }
        localStorage.setItem("smart_hospital_doctor_profile", JSON.stringify(doctorData));
        setActiveRole("doctor");
    };

    // Separate Doctor Logout
    const logoutDoctor = () => {
        localStorage.removeItem("smart_hospital_doctor_profile");
        localStorage.removeItem("smart_hospital_doctor_token");
        setDoctor(null);
        setDoctorToken(null);
    };

    return (
        <AuthContext.Provider
            value={{
                // Patient Auth
                user,
                token,
                isAuthenticated: Boolean(user),
                isPatientAuthenticated: Boolean(user),
                loginWithGoogle,
                loginDemo,
                logout: logoutPatient,
                logoutPatient,

                // Doctor Auth
                doctor,
                doctorToken,
                isDoctorAuthenticated: Boolean(doctor),
                loginDoctor,
                logoutDoctor,

                // Active Portal Role
                activeRole,
                setActiveRole,

                // General
                isLoading,
                error,
                googleClientId,
                isGoogleConfigured,
                setError
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

export default useAuth;
