import React from "react";
import { Activity, PhoneCall, Shield, LogOut, User, Stethoscope } from "lucide-react";
import useAuth from "../hooks/useAuth";

export const Navbar = () => {
    const { 
        user, 
        isAuthenticated, 
        logoutPatient, 
        doctor, 
        isDoctorAuthenticated, 
        logoutDoctor, 
        activeRole 
    } = useAuth();

    return (
        <header className="hospital-navbar">
            <div className="navbar-inner">
                {/* Brand & Emblem */}
                <div className="navbar-brand">
                    <div className="brand-logo-badge">
                        <div className="cross-icon-wrapper">
                            <span className="cross-bar-vertical" />
                            <span className="cross-bar-horizontal" />
                            <Activity size={18} className="cross-pulse-icon" />
                        </div>
                    </div>
                    <div className="brand-text-block">
                        <div className="brand-name">
                            Mysuru <span className="brand-accent">Smart Healthcare</span>
                        </div>
                        <div className="brand-tagline">
                            Autonomous OPD Queue & 5-Floor Hospital Blueprint System
                        </div>
                    </div>
                </div>

                {/* Center / Hospital Accreditation Ticker */}
                <div className="navbar-center-status">
                    <div className="status-live-pill">
                        <span className="live-dot-pulse" />
                        <span className="status-live-text">OPD TRIAGE ACTIVE</span>
                    </div>
                    <span className="status-divider">•</span>
                    <span className="status-accreditation">NABH & JCI Accredited Hospital</span>
                </div>

                {/* Right / Emergency Helpline & Active User Profile */}
                <div className="navbar-actions">
                    <a href="tel:108" className="emergency-hotline-btn" title="National Emergency Ambulance Helpline">
                        <PhoneCall size={16} className="emergency-icon swing" />
                        <div className="hotline-text">
                            <span className="hotline-sub">24/7 TRAUMA SOS</span>
                            <span className="hotline-num">108 / 1800-419-CARE</span>
                        </div>
                    </a>

                    {/* Active Doctor Session Chip & Logout */}
                    {activeRole === "doctor" && isDoctorAuthenticated && doctor && (
                        <div className="navbar-user-chip doctor-chip flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-100">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 flex-shrink-0">
                                <Stethoscope size={16} />
                            </div>
                            <div className="user-nav-info">
                                <span className="user-nav-name font-bold text-white text-xs">{doctor.name}</span>
                                <span className="user-nav-mrn text-[10px] text-emerald-300 block">{doctor.department}</span>
                            </div>
                            <button 
                                onClick={logoutDoctor} 
                                className="nav-logout-btn ml-1 flex items-center gap-1 px-2 py-1 rounded bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-500/40 transition text-xs font-semibold"
                                title="Sign Out of Doctor Portal"
                                type="button"
                            >
                                <LogOut size={14} />
                                <span>Doctor Logout</span>
                            </button>
                        </div>
                    )}

                    {/* Active Patient Session Chip & Logout */}
                    {(activeRole !== "doctor" || !isDoctorAuthenticated) && isAuthenticated && user && (
                        <div className="navbar-user-chip flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-950/70 border border-sky-500/40 text-sky-100">
                            {user.profilePicture ? (
                                <img 
                                    src={user.profilePicture} 
                                    alt={user.name} 
                                    className="user-nav-avatar w-8 h-8 rounded-full object-cover" 
                                    referrerPolicy="no-referrer"
                                />
                            ) : (
                                <div className="user-nav-avatar-fallback w-8 h-8 rounded-full bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-300">
                                    <User size={16} />
                                </div>
                            )}
                            <div className="user-nav-info">
                                <span className="user-nav-name font-bold text-white text-xs">{user.name?.split(" ")[0]}</span>
                                <span className="user-nav-mrn text-[10px] text-sky-300 block">{user.medicalRecordNumber || "PATIENT"}</span>
                            </div>
                            <button 
                                onClick={logoutPatient} 
                                className="nav-logout-btn ml-1 flex items-center gap-1 px-2 py-1 rounded bg-rose-900/60 hover:bg-rose-800 text-rose-200 border border-rose-500/40 transition text-xs font-semibold" 
                                title="Sign Out of Patient Portal"
                                type="button"
                            >
                                <LogOut size={14} />
                                <span>Patient Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
