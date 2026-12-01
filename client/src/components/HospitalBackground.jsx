import React from "react";

export const HospitalBackground = () => {
    return (
        <div className="hospital-bg-container" aria-hidden="true">
            {/* Dark medical radial and linear gradients */}
            <div className="hospital-bg-gradient" />

            {/* High-res authentic hospital photography layer with clinical overlay */}
            <div className="hospital-bg-image" />

            {/* Subtle medical grid matrix */}
            <div className="hospital-bg-grid" />

            {/* Floating medical iconography with soft ambient glow */}
            <div className="floating-medical-elements">
                <div className="floating-element float-1">
                    <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                        <path d="M12 5v14M5 12h14" opacity="0.3"/>
                    </svg>
                </div>
                <div className="floating-element float-2">
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M12 2v20M2 12h20" />
                        <rect x="5" y="5" width="14" height="14" rx="3" strokeDasharray="3 3" opacity="0.4" />
                    </svg>
                </div>
                <div className="floating-element float-3">
                    <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/>
                        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>
                        <path d="M9 12H4s.55-3.03 2-4.5c1.62-1.63 5-2 5-2"/>
                    </svg>
                </div>
                <div className="floating-element float-4">
                    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                    </svg>
                </div>
            </div>

            {/* Glowing hospital aura orbs */}
            <div className="aura-glow aura-cyan" />
            <div className="aura-glow aura-blue" />
            <div className="aura-glow aura-emerald" />
        </div>
    );
};

export default HospitalBackground;
