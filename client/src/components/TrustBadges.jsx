import React from "react";
import { ShieldCheck, Lock, Award, HeartHandshake } from "lucide-react";

export const TrustBadges = () => {
    return (
        <div className="trust-badges-container">
            <div className="trust-badge-item">
                <ShieldCheck size={18} className="trust-icon" />
                <div className="trust-badge-text">
                    <span className="trust-title">NABH & JCI</span>
                    <span className="trust-subtitle">Hospital Standards</span>
                </div>
            </div>

            <div className="trust-badge-item">
                <Lock size={18} className="trust-icon" />
                <div className="trust-badge-text">
                    <span className="trust-title">HIPAA Compliant</span>
                    <span className="trust-subtitle">256-Bit SSL Encryption</span>
                </div>
            </div>

            <div className="trust-badge-item">
                <Award size={18} className="trust-icon" />
                <div className="trust-badge-text">
                    <span className="trust-title">Verified Doctors</span>
                    <span className="trust-subtitle">Authorized Specialists</span>
                </div>
            </div>

            <div className="trust-badge-item">
                <HeartHandshake size={18} className="trust-icon" />
                <div className="trust-badge-text">
                    <span className="trust-title">Govt. Certified</span>
                    <span className="trust-subtitle">Public Healthcare Network</span>
                </div>
            </div>
        </div>
    );
};

export default TrustBadges;
