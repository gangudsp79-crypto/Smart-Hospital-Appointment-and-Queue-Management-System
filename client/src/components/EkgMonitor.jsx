import React from "react";
import { Activity, Heart, Shield, Radio } from "lucide-react";

export const EkgMonitor = () => {
    return (
        <div className="ekg-monitor-card">
            <div className="ekg-header">
                <div className="ekg-title">
                    <span className="live-indicator-dot" />
                    <span className="ekg-badge-text">TELEMETRY SYSTEM • LIVE MONITOR</span>
                </div>
                <div className="ekg-status-pill">
                    <Radio className="ekg-status-icon pulse-fast" size={14} />
                    <span>SYNCHRONIZED</span>
                </div>
            </div>

            {/* Live animated SVG ECG Wave */}
            <div className="ekg-wave-display">
                <svg viewBox="0 0 500 80" className="ekg-svg" preserveAspectRatio="none">
                    <path
                        className="ekg-path-bg"
                        d="M0,40 L70,40 L80,40 L90,15 L100,65 L110,25 L120,45 L130,40 L220,40 L230,40 L240,15 L250,65 L260,25 L270,45 L280,40 L370,40 L380,40 L390,15 L400,65 L410,25 L420,45 L430,40 L500,40"
                    />
                    <path
                        className="ekg-path-animated"
                        d="M0,40 L70,40 L80,40 L90,15 L100,65 L110,25 L120,45 L130,40 L220,40 L230,40 L240,15 L250,65 L260,25 L270,45 L280,40 L370,40 L380,40 L390,15 L400,65 L410,25 L420,45 L430,40 L500,40"
                    />
                </svg>
                <div className="ekg-scanline" />
            </div>

            {/* Clinical Vitals Row */}
            <div className="ekg-vitals-row">
                <div className="vital-item">
                    <div className="vital-label">
                        <Heart size={14} className="vital-icon heart-icon" />
                        <span>HEART RATE</span>
                    </div>
                    <div className="vital-value">
                        72 <span className="vital-unit">BPM</span>
                    </div>
                </div>

                <div className="vital-item">
                    <div className="vital-label">
                        <Activity size={14} className="vital-icon pulse-icon" />
                        <span>SPO2 OXYGEN</span>
                    </div>
                    <div className="vital-value">
                        99% <span className="vital-unit">OPTIMAL</span>
                    </div>
                </div>

                <div className="vital-item">
                    <div className="vital-label">
                        <Shield size={14} className="vital-icon shield-icon" />
                        <span>AVG QUEUE WAIT</span>
                    </div>
                    <div className="vital-value text-cyan">
                        8 <span className="vital-unit">MINS</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EkgMonitor;
