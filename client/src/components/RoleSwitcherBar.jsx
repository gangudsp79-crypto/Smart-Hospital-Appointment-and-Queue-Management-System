import React from "react";
import { 
    User, 
    Stethoscope, 
    FlaskConical, 
    Pill, 
    GitMerge, 
    ShieldCheck, 
    Sparkles 
} from "lucide-react";
import useAuth from "../hooks/useAuth";

export const RoleSwitcherBar = ({ activeRole, onSelectRole }) => {
    const { user, isAuthenticated, doctor, isDoctorAuthenticated } = useAuth();

    const roles = [
        {
            id: "patient",
            label: "Patient Portal",
            badge: isAuthenticated && user ? `Logged in: ${user.name?.split(" ")[0]}` : "Patient Sign-In / Demo",
            icon: User,
            color: "sky"
        },
        {
            id: "doctor",
            label: "Doctor OPD Desk",
            badge: isDoctorAuthenticated && doctor ? `Logged in: ${doctor.name}` : "Doctor Mobile & OTP Sign-In",
            icon: Stethoscope,
            color: "emerald"
        },
        {
            id: "lab",
            label: "Diagnostic Lab Desk",
            badge: "Zero-Login • All Hospitals",
            icon: FlaskConical,
            color: "purple"
        },
        {
            id: "pharmacy",
            label: "Hospital Pharmacy Desk",
            badge: "Zero-Login • All Hospitals",
            icon: Pill,
            color: "amber"
        },
        {
            id: "flow",
            label: "System Flow Visualizer",
            badge: "Live Telemetry Pipeline",
            icon: GitMerge,
            color: "cyan"
        }
    ];

    return (
        <div className="role-switcher-container">
            <div className="role-switcher-inner">
                <div className="role-switcher-header">
                    <div className="flex items-center gap-2">
                        <span className="live-pulse-dot" />
                        <span className="role-switcher-title">MULTI-ROLE HEALTHCARE SIMULATION</span>
                    </div>
                    <span className="role-switcher-sub">
                        Switch roles to test the complete end-to-end journey with zero data leakage
                    </span>
                </div>

                <div className="role-buttons-grid">
                    {roles.map((r) => {
                        const Icon = r.icon;
                        const isActive = activeRole === r.id;
                        return (
                            <button
                                key={r.id}
                                type="button"
                                onClick={() => onSelectRole(r.id)}
                                className={`role-select-btn ${isActive ? "active" : ""} role-${r.color}`}
                            >
                                <div className="role-btn-icon-wrapper">
                                    <Icon size={18} />
                                </div>
                                <div className="role-btn-text">
                                    <strong className="role-name">{r.label}</strong>
                                    <span className="role-desc">{r.badge}</span>
                                </div>
                                {isActive && <span className="active-glow-pill">Active</span>}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default RoleSwitcherBar;
