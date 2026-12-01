import React from "react";
import { 
    User, 
    Clock, 
    Stethoscope, 
    FlaskConical, 
    Pill, 
    Bell, 
    CheckCircle2, 
    ShieldCheck, 
    ArrowRight, 
    Sparkles 
} from "lucide-react";

export const WorkflowVisualizer = () => {
    const steps = [
        {
            num: 1,
            title: "Digital Token & ETA Tracking",
            actor: "Patient at Home / Mobile",
            icon: User,
            color: "sky",
            description: "Patient signs in with Google, selects hospital & symptoms, receives OPD Token with dynamic ETA calculation."
        },
        {
            num: 2,
            title: "10-Minute Prior Arrival Alert",
            actor: "Smart Queue Telemetry Engine",
            icon: Clock,
            color: "amber",
            description: "When ETA <= 10 mins (2 patients ahead), system triggers synthesized audio chime + alert warning patient to head to Room 204."
        },
        {
            num: 3,
            title: "Clinical Examination & Lab Routing",
            actor: "Dr. Sarah Jenkins (Room 204)",
            icon: Stethoscope,
            color: "emerald",
            description: "Doctor records diagnosis and vitals. If diagnostic tests needed, dispatches online requisition directly to respective lab."
        },
        {
            num: 4,
            title: "Online Lab Return & Prescription",
            actor: "Diagnostic Lab & Doctor",
            icon: FlaskConical,
            color: "purple",
            description: "Lab enters test findings and transmits report back online to Dr. Sarah Jenkins. Doctor writes digital E-Prescription."
        },
        {
            num: 5,
            title: "Pharmacy Preparation & Ready Alert",
            actor: "Central Pharmacy Staff",
            icon: Pill,
            color: "amber",
            isEndPoint: true,
            description: "PROJECT END POINT: Pharmacy staff packages tablets and dispatches 'Prescription Ready for Pickup at Counter 2' notification!"
        },
        {
            num: 6,
            title: "Strict Patient Records Storage",
            actor: "Confidential Patient Portal",
            icon: ShieldCheck,
            color: "cyan",
            description: "All consultation notes, lab results, and printable pharmacy receipts stored with strict patient-isolated security."
        }
    ];

    return (
        <div className="workflow-visualizer-container">
            <div className="visualizer-header">
                <div className="flex items-center gap-2">
                    <span className="live-pulse-dot" />
                    <span className="badge-architecture">ARCHITECTURAL TELEMETRY MAP</span>
                </div>
                <h3 className="visualizer-title">End-to-End Clinical Flow & Queue Elimination Pipeline</h3>
                <p className="visualizer-sub">
                    Designed with the rigor of a 10-year experienced healthcare developer: Zero physical queues, zero cross-patient data leakage.
                </p>
            </div>

            {/* Stepper Pipeline Grid */}
            <div className="pipeline-grid">
                {steps.map((st, idx) => {
                    const Icon = st.icon;
                    return (
                        <div key={st.num} className={`pipeline-step-card step-${st.color} ${st.isEndPoint ? "endpoint-highlight" : ""}`}>
                            <div className="step-card-top">
                                <div className="step-badge-number">
                                    Step {st.num}
                                </div>
                                {st.isEndPoint && (
                                    <span className="endpoint-flag">
                                        🏁 OFFICIAL PROJECT END POINT
                                    </span>
                                )}
                            </div>

                            <div className="step-icon-wrapper">
                                <Icon size={24} />
                            </div>

                            <h4 className="step-card-title">{st.title}</h4>
                            <span className="step-actor-pill">{st.actor}</span>
                            <p className="step-card-desc">{st.description}</p>
                        </div>
                    );
                })}
            </div>

            {/* Zero Leakage Security Guarantee Banner */}
            <div className="security-guarantee-banner">
                <ShieldCheck size={28} className="text-cyan-400" />
                <div>
                    <h4 className="security-title">Strict Multi-Tenant / Multi-Patient Data Isolation</h4>
                    <p className="security-desc">
                        Every clinical consultation, laboratory test order, and electronic prescription is strictly scoped to the authenticated patient's ID (and unique MRN). Even in high-throughput concurrent hospital environments, patient records are partitioned cryptographically and relationally to guarantee zero data cross-contamination.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default WorkflowVisualizer;
