import React from "react";
import { Stethoscope, Clock, ShieldCheck, Users, CheckCircle2, Award } from "lucide-react";
import EkgMonitor from "./EkgMonitor";

export const DoctorConsultationShowcase = () => {
    return (
        <div className="doctor-showcase-container">
            {/* Hospital Headline & Subtitle */}
            <div className="hero-badge-pill">
                <span className="pulse-dot-cyan" />
                <span>Next-Gen Smart Healthcare Platform</span>
            </div>

            <h1 className="hero-main-title">
                Zero-Wait Patient Care & <span className="gradient-text">Smart Queue Network</span>
            </h1>

            <p className="hero-description">
                Say goodbye to exhausting hospital queues. Authenticate with your Google account to receive an 
                instant digital OPD token, track your doctor's room status in real-time, and get notified 10 minutes 
                before your consultation begins.
            </p>

            {/* Doctor & Patient Live Interaction Card */}
            <div className="doctor-patient-visual-card">
                <div className="doctor-image-wrapper">
                    <img 
                        src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=700&q=80" 
                        alt="Doctor consulting with patient in modern smart hospital clinic" 
                        className="doctor-patient-image"
                        loading="lazy"
                    />
                    <div className="doctor-overlay-gradient" />
                    <div className="doctor-image-tag">
                        <Award size={14} className="tag-icon" />
                        <span>Board Certified OPD Specialists</span>
                    </div>
                </div>

                <div className="doctor-card-content">
                    <div className="doctor-meta">
                        <div className="doctor-avatar-circle">
                            <Stethoscope size={18} className="text-cyan-400" />
                        </div>
                        <div>
                            <h4 className="doctor-name">Dr. Rajesh Gowda, MBBS, MD</h4>
                            <p className="doctor-sub">Senior Consultant Physician • Apollo BGS Hospital, Mysuru</p>
                        </div>
                    </div>

                    <div className="doctor-quote">
                        "Smart token scheduling ensures patients spend time resting in comfort, not waiting in overcrowded hospital corridors."
                    </div>

                    <div className="doctor-badges-row">
                        <span className="doc-pill"><CheckCircle2 size={13} /> Token-Based Calling</span>
                        <span className="doc-pill"><Clock size={13} /> 10-Min Early Arrival Alert</span>
                        <span className="doc-pill"><ShieldCheck size={13} /> Verified EHR History</span>
                    </div>
                </div>
            </div>

            {/* Real-Time EKG Cardiac Telemetry Monitor */}
            <EkgMonitor />

            {/* Hospital Impact Metrics */}
            <div className="hospital-stats-grid">
                <div className="stat-card">
                    <div className="stat-number">15,000+</div>
                    <div className="stat-label">Happy Patients Treated</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number text-cyan">&lt; 8 min</div>
                    <div className="stat-label">Avg. OPD Queue Wait Time</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number text-emerald">10-Min</div>
                    <div className="stat-label">Smart Phone Alert Prior</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">99.8%</div>
                    <div className="stat-label">Positive Care Feedback</div>
                </div>
            </div>
        </div>
    );
};

export default DoctorConsultationShowcase;
