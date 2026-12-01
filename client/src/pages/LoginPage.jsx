import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { 
    ShieldCheck, 
    Sparkles, 
    Clock, 
    AlertCircle, 
    CheckCircle2, 
    Key, 
    Lock, 
    HeartHandshake, 
    Building2, 
    Stethoscope,
    ArrowRight,
    Phone,
    Shield
} from "lucide-react";
import useAuth from "../hooks/useAuth";
import DoctorConsultationShowcase from "../components/DoctorConsultationShowcase";
import TrustBadges from "../components/TrustBadges";
import DoctorLoginModal from "../components/doctor/DoctorLoginModal";

export const LoginPage = ({ onDoctorLoginSuccess, onSwitchToDoctor }) => {
    const { 
        loginWithGoogle, 
        loginDemo, 
        isLoading, 
        error, 
        setError, 
        isGoogleConfigured,
        googleClientId,
        setActiveRole
    } = useAuth();

    const [activeTab, setActiveTab] = useState("patient"); // patient | staff
    const [loginMessage, setLoginMessage] = useState("");
    const [showDoctorModal, setShowDoctorModal] = useState(false);

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            setLoginMessage("Verifying Google Credentials with Hospital Security Core...");
            await loginWithGoogle(credentialResponse.credential);
            setLoginMessage("");
        } catch (err) {
            console.error("Google Login verification failed:", err);
            setLoginMessage("");
        }
    };

    const handleGoogleFailure = () => {
        setError("Google authentication was cancelled or failed to initialize. Please check your browser pop-up settings or network connection.");
    };

    const handleDemoPatientLogin = async () => {
        try {
            setLoginMessage("Loading Patient Portal Session...");
            await loginDemo();
            setLoginMessage("");
        } catch (err) {
            console.error("Demo login error:", err);
            setLoginMessage("");
        }
    };

    const handleDoctorSuccess = (doc, token) => {
        setShowDoctorModal(false);
        if (onDoctorLoginSuccess) {
            onDoctorLoginSuccess(doc, token);
        }
    };

    return (
        <main className="login-page-wrapper">
            {showDoctorModal && (
                <DoctorLoginModal 
                    onLoginSuccess={handleDoctorSuccess}
                    onClose={() => setShowDoctorModal(false)}
                />
            )}

            <div className="login-page-grid">
                {/* Left Side: Hospital Impact, Doctor Treating Patient Showcase & Live EKG */}
                <section className="login-hero-section">
                    <DoctorConsultationShowcase />
                </section>

                {/* Right Side: High-Aesthetic Glassmorphism Patient Login Portal */}
                <section className="login-card-section">
                    <div className="patient-login-glass-card">
                        {/* Hospital Medical Cross Badge */}
                        <div className="card-top-indicator">
                            <div className="medical-emblem-badge">
                                <Stethoscope size={22} className="emblem-stethoscope" />
                                <span className="emblem-pulse-ring" />
                            </div>
                            <div className="emblem-text">
                                <span className="card-badge-kicker">Mysuru Smart Healthcare Network</span>
                                <h2 className="card-title">Hospital Portal Access</h2>
                            </div>
                        </div>

                        {/* Portal Role Tabs */}
                        <div className="portal-tabs-nav">
                            <button 
                                className={`portal-tab ${activeTab === "patient" ? "active" : ""}`}
                                onClick={() => setActiveTab("patient")}
                                type="button"
                            >
                                <HeartHandshake size={16} />
                                <span>Patient OPD Sign-In</span>
                            </button>
                            <button 
                                className={`portal-tab ${activeTab === "staff" ? "active" : ""}`}
                                onClick={() => {
                                    if (onSwitchToDoctor) {
                                        onSwitchToDoctor();
                                    } else {
                                        setActiveRole("doctor");
                                    }
                                }}
                                type="button"
                                title="Doctor & Staff Authentication"
                            >
                                <Stethoscope size={16} className="text-emerald-400" />
                                <span>Doctor Portal (Mobile & OTP)</span>
                            </button>
                        </div>

                        {activeTab === "staff" ? (
                            <div className="staff-portal-notice p-5 rounded-2xl bg-slate-900/80 border border-slate-700/60 text-center">
                                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                                    <Stethoscope size={24} />
                                </div>
                                <h4 className="text-base font-bold text-slate-100 mb-1">
                                    Attending Doctor & Specialist Login
                                </h4>
                                <p className="text-xs text-slate-400 mb-4 max-w-sm mx-auto">
                                    Authenticate using your registered mobile number and OTP. Strict hospital affiliation verification ensures non-overlapping OPD queues.
                                </p>

                                <button 
                                    className="btn-doctor-submit mb-3"
                                    onClick={() => setShowDoctorModal(true)}
                                    type="button"
                                >
                                    <Phone size={16} />
                                    <span>Doctor Mobile & OTP Sign-In</span>
                                    <ArrowRight size={16} />
                                </button>

                                <button 
                                    className="btn-back-patient text-xs text-slate-400 hover:text-slate-200 underline"
                                    onClick={() => setActiveTab("patient")}
                                    type="button"
                                >
                                    ← Return to Patient Login
                                </button>
                            </div>
                        ) : (
                            <div className="patient-auth-flow">
                                <p className="card-subtitle">
                                    Sign in with your verified Google account to generate an instant OPD token, 
                                    track doctor availability, and receive timely consultation notifications.
                                </p>

                                {/* Notification / Error Banner */}
                                {error && (
                                    <div className="auth-alert-box error" role="alert">
                                        <AlertCircle size={18} className="alert-icon" />
                                        <div className="alert-content">
                                            <strong>Authentication Alert</strong>
                                            <p>{error}</p>
                                        </div>
                                        <button 
                                            className="alert-dismiss" 
                                            onClick={() => setError(null)}
                                            aria-label="Dismiss error"
                                        >
                                            ×
                                        </button>
                                    </div>
                                )}

                                {loginMessage && (
                                    <div className="auth-alert-box info" role="status">
                                        <span className="mini-spinner" />
                                        <p>{loginMessage}</p>
                                    </div>
                                )}

                                {/* Google OAuth Login Container */}
                                <div className="google-auth-box">
                                    {import.meta.env.VITE_DEMO_MODE === "true" ? (
                                        <div className="client-id-pending-card" role="status">
                                            <div className="pending-badge">
                                                <Sparkles size={16} className="text-sky-400" />
                                                <span>Frontend Demo Mode</span>
                                            </div>
                                            <p className="pending-desc">
                                                Sign-in and hospital workflows are simulated locally in this browser for interview preview.
                                            </p>
                                            <p className="pending-hint">
                                                No account, server, or real patient data is used.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="google-btn-wrapper">
                                            {isGoogleConfigured ? (
                                                <div className="google-oauth-widget-container">
                                                    <GoogleLogin
                                                        onSuccess={handleGoogleSuccess}
                                                        onError={handleGoogleFailure}
                                                        shape="pill"
                                                        theme="outline"
                                                        size="large"
                                                        text="continue_with"
                                                        width="100%"
                                                        logo_alignment="left"
                                                        auto_select={false}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="client-id-pending-card">
                                                    <div className="pending-badge">
                                                        <Key size={16} className="text-sky-400" />
                                                        <span>Google OAuth Ready</span>
                                                    </div>
                                                    <p className="pending-desc">
                                                        <code>VITE_GOOGLE_CLIENT_ID</code> is awaiting your Google Web Client ID in <code>client/.env</code>.
                                                    </p>
                                                    <p className="pending-hint">
                                                        Paste your Client ID into <code>client/.env</code> and <code>server/.env</code> to connect live Google Cloud accounts.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Instant One-Click Demo Patient Login Button */}
                                    <div className="demo-login-divider">
                                        <span>OR TEST IMMEDIATELY</span>
                                    </div>

                                    <button
                                        className="btn-demo-patient"
                                        onClick={handleDemoPatientLogin}
                                        disabled={isLoading}
                                        type="button"
                                    >
                                        {isLoading ? (
                                            <>
                                                <span className="mini-spinner" />
                                                <span>Loading Patient Portal...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles size={18} className="sparkle-icon" />
                                                <span>One-Click Patient Demo Sign-In</span>
                                                <ArrowRight size={16} className="arrow-icon" />
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* Patient Benefits List */}
                                <div className="patient-benefits-list">
                                    <div className="benefit-item">
                                        <CheckCircle2 size={16} className="benefit-icon" />
                                        <span>Instant Digital OPD Token generation from home</span>
                                    </div>
                                    <div className="benefit-item">
                                        <Clock size={16} className="benefit-icon" />
                                        <span>10-Minute early departure SMS & push alerts</span>
                                    </div>
                                    <div className="benefit-item">
                                        <Lock size={16} className="benefit-icon" />
                                        <span>256-Bit encrypted electronic health records (EHR)</span>
                                    </div>
                                </div>

                                {/* Trust & Data Privacy Badges */}
                                <div className="card-footer-trust">
                                    <ShieldCheck size={16} className="text-emerald-400" />
                                    <span>HIPAA & NABH Certified Data Privacy Protection</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Trust Badges Bar */}
                    <TrustBadges />
                </section>
            </div>
        </main>
    );
};

export default LoginPage;
