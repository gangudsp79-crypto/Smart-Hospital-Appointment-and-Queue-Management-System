import React from "react";
import { 
    CheckCircle2, 
    Printer, 
    ArrowRight, 
    Clock, 
    MapPin, 
    Stethoscope, 
    Building2, 
    ShieldCheck, 
    QrCode, 
    Calendar, 
    Bell,
    HeartPulse
} from "lucide-react";

/**
 * ==============================================================================
 * DIGITAL OPD TICKET COMPONENT
 * ==============================================================================
 * Displays the officially generated OPD Queue Slip with real-time token number,
 * attending physician, consultation ward directions, QR code, and wait estimate.
 */
export const DigitalOpdTicket = ({ 
    appointment, 
    onViewLiveDashboard, 
    onBookAnother 
}) => {
    if (!appointment) return null;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="opd-ticket-wrapper">
            {/* Success Celebration Alert */}
            <div className="ticket-success-alert">
                <CheckCircle2 size={24} className="text-emerald-400" />
                <div>
                    <h4>Appointment Confirmed & OPD Token Generated!</h4>
                    <p>Your queue token is active in the hospital system. Please head to your consultation ward.</p>
                </div>
            </div>

            {/* Official Hospital Digital OPD Slip */}
            <div className="digital-ticket-container printable-area">
                {/* Ticket Top Hospital Header */}
                <div className="ticket-header">
                    <div className="ticket-hospital-brand">
                        <div className="hospital-icon-frame">
                            <HeartPulse size={24} className="text-cyan-400" />
                        </div>
                        <div>
                            <h3 className="ticket-hospital-name">{appointment.hospitalName || "Apollo BGS Hospital, Mysuru"}</h3>
                            <p className="ticket-hospital-address">{appointment.hospitalAddress || "Kuvempunagar, Mysuru, Karnataka"}</p>
                        </div>
                    </div>

                    <div className="ticket-header-meta">
                        <span className="slip-type-badge">Official OPD Consultation Pass</span>
                        <span className="ticket-date">Date: {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>
                </div>

                {/* Big Token Number Callout */}
                <div className="ticket-token-hero">
                    <span className="token-hero-label">YOUR LIVE QUEUE TOKEN</span>
                    <div className="token-hero-digits">{appointment.tokenNumber}</div>
                    <div className="token-hero-sub">
                        <span>Current In Room: <strong>{appointment.currentTokenInRoom || "A-101"}</strong></span>
                        <span className="dot-sep">•</span>
                        <span>Queue Position: <strong>{appointment.queuePosition || 2} Patients Ahead</strong></span>
                    </div>
                </div>

                {/* Grid of Clinical Consultation Details */}
                <div className="ticket-details-grid">
                    <div className="ticket-detail-item">
                        <Stethoscope size={16} className="detail-icon" />
                        <div>
                            <span className="item-label">Consulting Physician</span>
                            <strong className="item-value">{appointment.doctorName}</strong>
                            <span className="item-sub">{appointment.department}</span>
                        </div>
                    </div>

                    <div className="ticket-detail-item">
                        <MapPin size={16} className="detail-icon" />
                        <div>
                            <span className="item-label">Architectural Blueprint Allocation</span>
                            <strong className="item-value">{appointment.roomNumber}</strong>
                            <span className="item-sub text-cyan-400">
                                {appointment.floorNumber ? `Floor ${appointment.floorNumber}` : "Allocated Ward"} • {appointment.wing || "Central Wing"} (Take Main Elevator)
                            </span>
                        </div>
                    </div>

                    <div className="ticket-detail-item">
                        <Clock size={16} className="detail-icon" />
                        <div>
                            <span className="item-label">Est. Waiting Time</span>
                            <strong className="item-value text-emerald-400">~{appointment.estimatedWaitMinutes || 8} Minutes</strong>
                            <span className="item-sub">10-Minute Alert is Active</span>
                        </div>
                    </div>

                    <div className="ticket-detail-item">
                        <ShieldCheck size={16} className="detail-icon" />
                        <div>
                            <span className="item-label">Patient Record (MRN)</span>
                            <strong className="item-value">{appointment.medicalRecordNumber}</strong>
                            <span className="item-sub">{appointment.patientName} ({appointment.patientGender}, {appointment.patientAge}y)</span>
                        </div>
                    </div>
                </div>

                {/* Symptoms / Reported Problem */}
                <div className="ticket-symptoms-box">
                    <span className="symptoms-box-label">Reported Symptoms / Disease Problem:</span>
                    <p className="symptoms-box-text">"{appointment.symptomsDescription}"</p>
                </div>

                {/* Barcode & Verification Footer */}
                <div className="ticket-footer-bar">
                    <div className="ticket-barcode-wrapper">
                        {/* Simulated clinical vector barcode */}
                        <div className="barcode-bars">
                            <span className="b-line w-2" /><span className="b-line w-4" /><span className="b-line w-1" />
                            <span className="b-line w-3" /><span className="b-line w-2" /><span className="b-line w-5" />
                            <span className="b-line w-1" /><span className="b-line w-3" /><span className="b-line w-4" />
                            <span className="b-line w-2" /><span className="b-line w-1" /><span className="b-line w-3" />
                        </div>
                        <span className="barcode-code">{appointment.qrCodeData || "APEX-OPD-7829-VERIFIED"}</span>
                    </div>

                    <div className="ticket-security-seal">
                        <ShieldCheck size={18} className="text-emerald-400" />
                        <span>System Verified Digital E-Pass</span>
                    </div>
                </div>
            </div>

            {/* Action Buttons Toolbar */}
            <div className="ticket-actions-toolbar no-print">
                <button 
                    type="button" 
                    onClick={onViewLiveDashboard}
                    className="btn-action-primary"
                >
                    <span>View Live OPD Queue Dashboard</span>
                    <ArrowRight size={16} />
                </button>

                <button 
                    type="button" 
                    onClick={handlePrint}
                    className="btn-action-secondary"
                >
                    <Printer size={16} />
                    <span>Print OPD Slip</span>
                </button>

                <button 
                    type="button" 
                    onClick={onBookAnother}
                    className="btn-action-ghost"
                >
                    <span>Book Another Consultation</span>
                </button>
            </div>
        </div>
    );
};

export default DigitalOpdTicket;

