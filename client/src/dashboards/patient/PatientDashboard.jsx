import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
    Clock, 
    Calendar, 
    FileText, 
    Activity, 
    Bell, 
    ShieldCheck, 
    MapPin, 
    Stethoscope, 
    LogOut, 
    User, 
    AlertTriangle,
    Heart,
    PhoneCall,
    CheckCircle2,
    Building2,
    PlusCircle,
    ChevronRight,
    ArrowRight,
    Search,
    Printer,
    FlaskConical,
    Pill,
    Sparkles,
    Trash2
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import authService from "../../services/authService";
import appointmentService from "../../services/appointmentService";
import clinicalService from "../../services/clinicalService";
import audioAlert from "../../utils/audioAlert";
import HospitalSelector from "../../components/HospitalSelector";
import SymptomDoctorMatcher from "../../components/SymptomDoctorMatcher";
import DigitalOpdTicket from "../../components/DigitalOpdTicket";
import NotificationDrawer from "../../components/NotificationDrawer";
import MedicalRecordsView from "../../components/MedicalRecordsView";

export const PatientDashboard = () => {
    const { user, logout } = useAuth();
    const [dashboardData, setDashboardData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Navigation Tabs: 'queue' (Live Status), 'book' (Find Hospital & Doctor), 'appointments' (History)
    const [activeTab, setActiveTab] = useState("queue");

    // Booking Wizard Flow States
    const [bookingStep, setBookingStep] = useState(1); // 1 = Hospital Select, 2 = Symptom & Doctor, 3 = Confirmed Ticket
    const [selectedHospital, setSelectedHospital] = useState(null);
    const [confirmedAppointment, setConfirmedAppointment] = useState(null);
    const [myAppointments, setMyAppointments] = useState([]);
    const [viewingTicket, setViewingTicket] = useState(null);
    const [cancelFeedback, setCancelFeedback] = useState(null);

    // Notifications State
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    // In-App Toast Notification (shown once when 10-min alert fires)
    const [toast, setToast] = useState(null); // { title, message, type }
    const toastTimerRef = useRef(null);

    // Guard refs — prevent chime/notification from firing repeatedly during polling
    const tenMinAlertFiredRef = useRef(false);
    const pharmacyAlertFiredRef = useRef(false);

    // Show an in-app toast notification (auto-dismisses after 6 seconds)
    const showToast = useCallback((title, message, type = "alert") => {
        setToast({ title, message, type });
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setToast(null), 6000);
    }, []);

    // Request browser-level notification permission on mount (silent, no forced prompt)
    useEffect(() => {
        if ("Notification" in window && Notification.permission === "default") {
            Notification.requestPermission();
        }
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    // Send a browser OS notification (only if permission already granted)
    const sendBrowserNotification = useCallback((title, body) => {
        if ("Notification" in window && Notification.permission === "granted") {
            new Notification(title, {
                body,
                icon: "/favicon.ico",
                badge: "/favicon.ico",
                tag: "hospital-alert",   // Prevents duplicate stacking
                renotify: false
            });
        }
    }, []);

    // Fetch dashboard, notifications, and appointment data from server
    const fetchDashboard = async () => {
        try {
            const data = await authService.getPatientDashboard();
            setDashboardData(data);
            if (data?.appointments) {
                setMyAppointments(data.appointments);
            }
            if (data?.notifications) {
                setNotifications(data.notifications);
                setUnreadCount(data.unreadNotificationsCount || 0);
            }

            // --- 10-Minute Queue Alert ---
            // Only fire ONCE when the flag transitions to true; reset when it goes false.
            if (data?.queueAlert?.isTenMinuteAlertActive) {
                if (!tenMinAlertFiredRef.current) {
                    tenMinAlertFiredRef.current = true;
                    // Play a soft, single chime — NOT repeated every poll cycle
                    audioAlert.playTenMinuteChime();
                    // Show in-app toast
                    const tokenNum = data?.patient?.activeQueueToken?.tokenNumber || "your token";
                    const room = data?.patient?.activeQueueToken?.roomNumber || "your room";
                    showToast(
                        "⏰ Your Appointment in ~10 Minutes!",
                        `Token ${tokenNum} — Please head to ${room} now.`,
                        "alert"
                    );
                    // Browser OS notification (if permission granted)
                    sendBrowserNotification(
                        "🏥 Appointment Alert — 10 Minutes",
                        `Token ${tokenNum}: Head to ${room}. Your turn is coming up soon!`
                    );
                }
            } else {
                // Reset guard so the alert can fire again if patient books a new appointment later
                tenMinAlertFiredRef.current = false;
            }

            // --- Pharmacy Ready Alert ---
            const tokenStatus = data?.patient?.activeQueueToken?.status;
            if (tokenStatus === "READY_FOR_PICKUP") {
                if (!pharmacyAlertFiredRef.current) {
                    pharmacyAlertFiredRef.current = true;
                    audioAlert.playPharmacyReadyChime();
                    const counter = data?.patient?.activeQueueToken?.prescriptionSummary?.pharmacyCounter || "Counter 2";
                    showToast(
                        "💊 Prescription Ready for Pickup!",
                        `Your medications are ready at ${counter}. Please collect them.`,
                        "pharmacy"
                    );
                    sendBrowserNotification(
                        "🏥 Pharmacy Ready — Collect Medications",
                        `Your prescription is ready at ${counter}. Present your token.`
                    );
                }
            } else {
                pharmacyAlertFiredRef.current = false;
            }
        } catch (err) {
            console.warn("Could not fetch dynamic dashboard data, using user cache:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // Load patient appointments history
    const fetchAppointments = async () => {
        try {
            const list = await appointmentService.getMyAppointments();
            setMyAppointments(list);
        } catch (err) {
            console.warn("Could not fetch appointments list:", err);
        }
    };

    const handleMarkNotificationRead = async (id) => {
        try {
            await clinicalService.markNotificationRead(id);
            setNotifications(prev => prev.map(n => (n._id === id || n.id === id ? { ...n, isRead: true } : n)));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (e) {}
    };

    const handleCancelActiveToken = async (appointmentId) => {
        if (!window.confirm("Are you sure you want to cancel this consultation token? This will release your active queue slot at this hospital so you can book a new one if desired.")) return;
        try {
            await appointmentService.cancelAppointment(appointmentId);
            setCancelFeedback("Token cancelled successfully. Queue slot released.");
            await fetchDashboard();
            await fetchAppointments();
        } catch (err) {
            alert(err.message || "Failed to cancel token");
        }
    };

    useEffect(() => {
        fetchDashboard();
        fetchAppointments();

        // Periodic polling every 5s for real-time queue & notification telemetry
        const interval = setInterval(() => {
            fetchDashboard();
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    // Patient and active queue token resolution
    const patient = dashboardData?.patient || user;
    const activeToken = patient?.activeQueueToken || {
        tokenNumber: "GM-01",
        tokenSequenceNumber: 1,
        department: "General Medicine / Room A-301",
        doctorName: "Dr. Rajesh Gowda, MBBS, MD",
        roomNumber: "Room A-301 (3rd Floor, Block A)",
        currentTokenInRoom: "GM-01",
        estimatedWaitMinutes: 8,
        status: "CALLING_SOON",
        hospitalName: "Apollo BGS Hospital, Mysuru"
    };

    // Triggered when patient finishes Step 1 (Hospital Selection)
    const handleHospitalProceed = (hospital) => {
        setSelectedHospital(hospital);
        setBookingStep(2);
    };

    // Triggered when appointment is confirmed and OPD token generated
    const handleAppointmentConfirmed = (appointment, updatedToken) => {
        setConfirmedAppointment(appointment);
        setBookingStep(3);

        // Update local dashboard state immediately
        if (dashboardData) {
            setDashboardData(prev => ({
                ...prev,
                patient: {
                    ...prev.patient,
                    activeQueueToken: updatedToken
                }
            }));
        }

        // Re-fetch appointments from server
        fetchAppointments();
    };

    // Switch directly to live dashboard view
    const handleViewLiveQueue = () => {
        setActiveTab("queue");
        setBookingStep(1);
        setConfirmedAppointment(null);
        setViewingTicket(null);
        fetchDashboard();
    };

    // Start a fresh booking flow
    const handleStartNewBooking = () => {
        setActiveTab("book");
        setBookingStep(1);
        setConfirmedAppointment(null);
        setViewingTicket(null);
    };

    return (
        <div className="patient-portal-container">
            {/* Top Patient Profile Header */}
            <div className="portal-header-card">
                <div className="portal-header-left">
                    <div className="patient-avatar-frame">
                        {patient?.profilePicture ? (
                            <img 
                                src={patient.profilePicture} 
                                alt={patient.name} 
                                className="patient-avatar-img"
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <div className="patient-avatar-placeholder">
                                <User size={32} />
                            </div>
                        )}
                        <span className="online-status-badge" />
                    </div>

                    <div className="patient-profile-details">
                        <div className="patient-kicker-row">
                            <span className="badge-patient-verified">
                                <ShieldCheck size={13} />
                                Google Verified Patient
                            </span>
                            <span className="patient-mrn-badge">
                                MRN: {patient?.medicalRecordNumber || "MRN-2026-784192"}
                            </span>
                        </div>
                        <h2 className="patient-welcome-name">
                            Welcome, {patient?.name || "Patient"}
                        </h2>
                        <p className="patient-email-sub">{patient?.email}</p>
                    </div>
                </div>

                <div className="portal-header-right">
                    <button 
                        type="button"
                        onClick={() => setIsNotificationOpen(true)}
                        className="btn-portal-notification-bell"
                        title="View Real-Time Alerts"
                    >
                        <Bell size={18} />
                        <span>Alerts</span>
                        {unreadCount > 0 && <span className="notification-badge-dot">{unreadCount}</span>}
                    </button>

                    <button 
                        type="button" 
                        onClick={handleStartNewBooking}
                        className="btn-portal-book-cta"
                    >
                        <PlusCircle size={16} />
                        <span>Find Hospital & Book Doctor</span>
                    </button>

                    <button onClick={logout} className="btn-portal-logout" type="button">
                        <LogOut size={16} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </div>

            {/* Portal Navigation Tabs */}
            <div className="portal-tabs-bar">
                <button 
                    type="button"
                    onClick={() => setActiveTab("queue")}
                    className={`portal-tab-btn ${activeTab === "queue" ? "active" : ""}`}
                >
                    <Activity size={17} />
                    <span>Live OPD Queue Status</span>
                    {activeToken && <span className="tab-pill-badge">{activeToken.tokenNumber}</span>}
                </button>

                <button 
                    type="button" 
                    onClick={() => { setActiveTab("book"); setBookingStep(1); }}
                    className={`portal-tab-btn ${activeTab === "book" ? "active" : ""}`}
                >
                    <Building2 size={17} />
                    <span>Find Nearby Hospital & Doctor Match</span>
                </button>

                <button 
                    type="button" 
                    onClick={() => setActiveTab("appointments")}
                    className={`portal-tab-btn ${activeTab === "appointments" ? "active" : ""}`}
                >
                    <Calendar size={17} />
                    <span>My Consultation Passes</span>
                    {myAppointments.length > 0 && <span className="tab-pill-badge">{myAppointments.length}</span>}
                </button>

                <button 
                    type="button" 
                    onClick={() => setActiveTab("records")}
                    className={`portal-tab-btn ${activeTab === "records" ? "active" : ""}`}
                >
                    <FileText size={17} />
                    <span>My Health Records & Prescriptions</span>
                    <span className="tab-pill-badge green">Confidential</span>
                </button>
            </div>

            {/* ================================================================= */}
            {/* TAB 1: LIVE OPD QUEUE TRACKING & STATUS                           */}
            {/* ================================================================= */}
            {activeTab === "queue" && (
                <div className="tab-content-fade">
                    {/* Alert Banners — only shown when genuinely relevant */}
                    {activeToken.status === "READY_FOR_PICKUP" ? (
                        <div className="queue-alert-banner pulse-emerald">
                            <div className="alert-banner-left">
                                <Pill size={28} className="text-emerald-400 swing" />
                                <div>
                                    <div className="alert-badge-text green">🏁 OFFICIAL PROJECT END POINT REACHED</div>
                                    <h3 className="alert-headline text-emerald-300">
                                        Prescription Ready for Pickup at {activeToken.prescriptionSummary?.pharmacyCounter || "Counter 2 - Express Dispense"}!
                                    </h3>
                                    <p className="alert-description">
                                        Your prescribed medications have been prepared and packaged at the Central Pharmacy. Please present Token <strong>#{activeToken.tokenNumber}</strong> for zero-queue collection!
                                    </p>
                                </div>
                            </div>
                            <div className="alert-banner-right">
                                <button 
                                    type="button"
                                    onClick={() => setActiveTab("records")}
                                    className="btn-change-doctor emerald"
                                >
                                    <FileText size={15} />
                                    <span>View Pharmacy Pass & Tablets</span>
                                </button>
                            </div>
                        </div>
                    ) : activeToken.estimatedWaitMinutes <= 10 && activeToken.estimatedWaitMinutes > 0 ? (
                        /* Smart 10-Minute Alert Banner — only shown when actually ≤10 min away */
                        <div className="queue-alert-banner pulse-amber">
                            <div className="alert-banner-left">
                                <Bell size={24} className="bell-alert-icon swing" />
                                <div>
                                    <div className="alert-badge-text">⏰ YOUR TURN IS APPROACHING</div>
                                    <h3 className="alert-headline">
                                        Token {activeToken.tokenNumber} — ~{activeToken.estimatedWaitMinutes} Min{activeToken.estimatedWaitMinutes !== 1 ? "s" : ""} to Go!
                                    </h3>
                                    <p className="alert-description">
                                        Current Token inside: <strong>{activeToken.currentTokenInRoom}</strong>. 
                                        Please make your way to <strong>{activeToken.roomNumber}</strong> now.
                                    </p>
                                </div>
                            </div>
                            <div className="alert-banner-right">
                                <button 
                                    type="button"
                                    onClick={handleStartNewBooking}
                                    className="btn-change-doctor"
                                >
                                    <PlusCircle size={15} />
                                    <span>Book Another Hospital</span>
                                </button>
                            </div>
                        </div>
                    ) : null}

                    {/* Live Journey Progression Stepper */}
                    <div className="journey-stepper-container">
                        <div className="journey-stepper-header">
                            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Live Consultation Pipeline</span>
                            <span className="text-xs text-cyan-400 font-medium">Status: {activeToken.status}</span>
                        </div>
                        <div className="journey-steps-track">
                            {[
                                { label: "1. Token Assigned", done: true },
                                { label: "2. 10-Min Alert", done: activeToken.status !== "WAITING" },
                                { label: "3. Doctor Consult", done: ["IN_CONSULTATION", "LAB_ORDERED", "LAB_COMPLETED", "SENT_TO_PHARMACY", "READY_FOR_PICKUP", "COMPLETED"].includes(activeToken.status) },
                                { label: "4. Lab Tests (if needed)", done: ["LAB_COMPLETED", "SENT_TO_PHARMACY", "READY_FOR_PICKUP", "COMPLETED"].includes(activeToken.status) },
                                { label: "5. Pharmacy Pack", done: ["SENT_TO_PHARMACY", "PHARMACY_PREPARING", "READY_FOR_PICKUP", "COMPLETED"].includes(activeToken.status) },
                                { label: "6. Ready for Pickup 🏁", done: ["READY_FOR_PICKUP", "DISPENSED", "COMPLETED"].includes(activeToken.status), highlight: true }
                            ].map((st, sIdx) => (
                                <div key={sIdx} className={`journey-step-chip ${st.done ? "done" : ""} ${st.highlight && st.done ? "endpoint-done" : ""}`}>
                                    <span className="step-dot" />
                                    <span>{st.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Dashboard Grid */}
                    <div className="portal-main-grid">
                        {/* Active OPD Token Highlight Card */}
                        <div className="opd-token-hero-card">
                            <div className="token-card-header">
                                <div className="token-header-title">
                                    <Activity size={18} className="text-cyan-400" />
                                    <span>LIVE OPD QUEUE STATUS</span>
                                </div>
                                <span className={`token-status-pill ${activeToken.status === "CALLING_SOON" ? "calling" : "waiting"}`}>
                                    {activeToken.status === "CALLING_SOON" ? "CALLING SOON" : "IN QUEUE"}
                                </span>
                            </div>

                            <div className="token-number-hero">
                                <span className="token-label">
                                    YOUR ORDERED TOKEN {activeToken.tokenSequenceNumber ? `(#${activeToken.tokenSequenceNumber})` : ""}
                                </span>
                                <div className="token-large-text">
                                    {activeToken.tokenSequenceNumber ? `#${activeToken.tokenSequenceNumber} ` : ""}({activeToken.tokenNumber})
                                </div>
                                <div className="token-sub-detail">
                                    {activeToken.hospitalName || "Apollo BGS Hospital, Mysuru"} • Sequential Queue Slot
                                </div>
                            </div>

                            <div className="token-details-grid">
                                <div className="token-detail-box">
                                    <Stethoscope size={16} className="detail-icon" />
                                    <div>
                                        <span className="detail-label">Attending Doctor</span>
                                        <strong>{activeToken.doctorName}</strong>
                                    </div>
                                </div>

                                <div className="token-detail-box">
                                    <Building2Hospital size={16} className="detail-icon" />
                                    <div>
                                        <span className="detail-label">Consultation Ward</span>
                                        <strong>{activeToken.department}</strong>
                                    </div>
                                </div>

                                <div className="token-detail-box">
                                    <MapPin size={16} className="detail-icon" />
                                    <div>
                                        <span className="detail-label">Room Allocation</span>
                                        <strong>{activeToken.roomNumber}</strong>
                                    </div>
                                </div>

                                <div className="token-detail-box">
                                    <Clock size={16} className="detail-icon" />
                                    <div>
                                        <span className="detail-label">Est. Waiting Time</span>
                                        <strong className="text-emerald-400">~{activeToken.estimatedWaitMinutes} Mins</strong>
                                    </div>
                                </div>
                            </div>

                            {/* Cancel Token Action Bar */}
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700/60">
                                <span className="text-xs text-slate-400">
                                    Holding 1 token at this hospital (Single-Token Rule)
                                </span>
                                {(activeToken._id || activeToken.id) && (
                                    <button 
                                        type="button" 
                                        onClick={() => handleCancelActiveToken(activeToken._id || activeToken.id)}
                                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1.5 transition underline font-medium"
                                    >
                                        <Trash2 size={13} />
                                        <span>Cancel Token (Release Slot)</span>
                                    </button>
                                )}
                            </div>

                            {cancelFeedback && (
                                <div className="mt-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 p-2 rounded">
                                    {cancelFeedback}
                                </div>
                            )}

                            {/* Progress Bar of Queue */}
                            <div className="queue-progress-wrapper mt-3">
                                <div className="progress-labels">
                                    <span>Tokens Ahead: <strong>2 Patients</strong></span>
                                    <span>Queue Pace: <strong>4 mins / patient</strong></span>
                                </div>
                                <div className="progress-track">
                                    <div className="progress-fill" style={{ width: "82%" }} />
                                </div>
                            </div>
                        </div>

                        {/* Patient Health Info & Quick Actions Column */}
                        <div className="portal-side-column">
                            {/* Patient Health Profile Card */}
                            <div className="patient-vitals-card">
                                <h4 className="side-card-title">
                                    <Heart size={16} className="text-rose-400" />
                                    <span>Registered Vitals & Records</span>
                                </h4>
                                <div className="vitals-mini-grid">
                                    <div className="vital-mini-item">
                                        <span className="vital-mini-label">Blood Group</span>
                                        <strong>{patient?.bloodGroup || "B+"}</strong>
                                    </div>
                                    <div className="vital-mini-item">
                                        <span className="vital-mini-label">Queue Alert</span>
                                        <strong className="text-emerald-400">SMS & E-Pass Active</strong>
                                    </div>
                                    <div className="vital-mini-item full-width">
                                        <span className="vital-mini-label">Emergency Contact</span>
                                        <strong>{patient?.emergencyContact?.name || "Family Guardian"} • {patient?.emergencyContact?.phone || "+1 (555) 991-2300"}</strong>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Hospital Services */}
                            <div className="quick-actions-card">
                                <h4 className="side-card-title">Quick Healthcare Actions</h4>
                                <div className="quick-actions-list">
                                    <button 
                                        className="quick-action-btn primary" 
                                        type="button"
                                        onClick={handleStartNewBooking}
                                    >
                                        <Calendar size={18} className="text-sky-400" />
                                        <span>Find Hospital & Match Doctor</span>
                                    </button>
                                    <button 
                                        className="quick-action-btn" 
                                        type="button"
                                        onClick={() => setActiveTab("appointments")}
                                    >
                                        <FileText size={18} className="text-emerald-400" />
                                        <span>View Digital OPD Tickets</span>
                                    </button>
                                    <a href="tel:108" className="quick-action-btn emergency">
                                        <PhoneCall size={18} className="text-red-400" />
                                        <span>Emergency SOS (Ambulance 108)</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ================================================================= */}
            {/* TAB 2: FIND HOSPITAL & MATCH DOCTOR BY PROBLEM                    */}
            {/* ================================================================= */}
            {activeTab === "book" && (
                <div className="tab-content-fade">
                    {/* Step Tracker Indicator */}
                    <div className="booking-stepper-bar">
                        <div className={`step-step-node ${bookingStep >= 1 ? "active" : ""}`}>
                            <span className="step-circle">1</span>
                            <span className="step-text">Select Nearby Hospital</span>
                        </div>
                        <div className={`step-line ${bookingStep >= 2 ? "active" : ""}`} />
                        <div className={`step-step-node ${bookingStep >= 2 ? "active" : ""}`}>
                            <span className="step-circle">2</span>
                            <span className="step-text">Symptoms & Doctor Match</span>
                        </div>
                        <div className={`step-line ${bookingStep >= 3 ? "active" : ""}`} />
                        <div className={`step-step-node ${bookingStep >= 3 ? "active" : ""}`}>
                            <span className="step-circle">3</span>
                            <span className="step-text">Live OPD Token Pass</span>
                        </div>
                    </div>

                    {/* Step 1: Hospital Discovery */}
                    {bookingStep === 1 && (
                        <HospitalSelector 
                            selectedHospital={selectedHospital}
                            onSelectHospital={(hosp) => setSelectedHospital(hosp)}
                            onProceed={handleHospitalProceed}
                        />
                    )}

                    {/* Step 2: Patient Intake, Symptoms & Doctor Match */}
                    {bookingStep === 2 && (
                        <SymptomDoctorMatcher 
                            selectedHospital={selectedHospital}
                            patientUser={patient}
                            onBackToHospitals={() => setBookingStep(1)}
                            onAppointmentConfirmed={handleAppointmentConfirmed}
                        />
                    )}

                    {/* Step 3: Confirmed OPD Ticket */}
                    {bookingStep === 3 && confirmedAppointment && (
                        <DigitalOpdTicket 
                            appointment={confirmedAppointment}
                            onViewLiveDashboard={handleViewLiveQueue}
                            onBookAnother={handleStartNewBooking}
                        />
                    )}
                </div>
            )}

            {/* ================================================================= */}
            {/* TAB 3: MY APPOINTMENTS & PAST TICKETS                             */}
            {/* ================================================================= */}
            {activeTab === "appointments" && (
                <div className="tab-content-fade">
                    {viewingTicket ? (
                        <div>
                            <button 
                                type="button" 
                                onClick={() => setViewingTicket(null)}
                                className="btn-back-to-list"
                            >
                                <ChevronRight size={16} className="rotate-180" />
                                <span>Back to All Appointments</span>
                            </button>
                            <DigitalOpdTicket 
                                appointment={viewingTicket}
                                onViewLiveDashboard={handleViewLiveQueue}
                                onBookAnother={handleStartNewBooking}
                            />
                        </div>
                    ) : (
                        <div className="appointments-history-view">
                            <div className="history-header-row">
                                <div>
                                    <h3 className="history-title">My Registered Consultations & Passes</h3>
                                    <p className="history-subtitle">
                                        All confirmed OPD queue tickets with attending doctors and room numbers.
                                    </p>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={handleStartNewBooking}
                                    className="btn-new-consultation"
                                >
                                    <PlusCircle size={16} />
                                    <span>New Consultation</span>
                                </button>
                            </div>

                            {myAppointments.length === 0 ? (
                                <div className="empty-appointments-card">
                                    <Calendar size={48} className="text-slate-500 mb-3" />
                                    <h4>No Consultations Booked Yet</h4>
                                    <p>Find a nearby hospital and get matched to the right doctor for your symptoms.</p>
                                    <button 
                                        type="button" 
                                        onClick={handleStartNewBooking}
                                        className="btn-start-first-booking"
                                    >
                                        Find Nearby Hospital & Doctor
                                    </button>
                                </div>
                            ) : (
                                <div className="appointments-table-cards">
                                    {myAppointments.map((apt, idx) => (
                                        <div key={apt._id || idx} className="appointment-record-card">
                                            <div className="record-left">
                                                <div className="record-token-pill">
                                                    <span className="token-label-tiny">TOKEN</span>
                                                    <strong className="token-value-strong">{apt.tokenNumber}</strong>
                                                </div>

                                                <div className="record-details">
                                                    <h4 className="record-doctor-name">{apt.doctorName}</h4>
                                                    <p className="record-dept">{apt.department} • {apt.roomNumber}</p>
                                                    <p className="record-hosp">
                                                        <Building2 size={13} className="inline mr-1 text-cyan-400" />
                                                        {apt.hospitalName}
                                                    </p>
                                                    {apt.symptomsDescription && (
                                                        <span className="record-symptom-tag">
                                                            Problem: "{apt.symptomsDescription}"
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="record-right">
                                                <div className="record-status-badge">
                                                    <span className="status-indicator-dot" />
                                                    <span>{apt.status || "CONFIRMED"}</span>
                                                </div>

                                                <button 
                                                    type="button" 
                                                    onClick={() => setViewingTicket(apt)}
                                                    className="btn-view-pass"
                                                >
                                                    <FileText size={15} />
                                                    <span>View Digital Pass</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* ================================================================= */}
            {/* TAB 4: MY HEALTH RECORDS & PRESCRIPTIONS (STRICT ISOLATION)       */}
            {/* ================================================================= */}
            {activeTab === "records" && (
                <div className="tab-content-fade">
                    <MedicalRecordsView patient={patient} />
                </div>
            )}

            {/* Slide-Over Notification Drawer */}
            <NotificationDrawer 
                isOpen={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
                notifications={notifications}
                onMarkAsRead={handleMarkNotificationRead}
            />

            {/* ================================================================= */}
            {/* IN-APP TOAST NOTIFICATION — Floats top-right, auto-dismisses       */}
            {/* ================================================================= */}
            {toast && (
                <div className={`hospital-toast-notification ${toast.type}`} role="alert" aria-live="polite">
                    <div className="toast-icon-wrap">
                        {toast.type === "pharmacy" ? <Pill size={22} /> : <Bell size={22} />}
                    </div>
                    <div className="toast-content">
                        <strong className="toast-title">{toast.title}</strong>
                        <p className="toast-message">{toast.message}</p>
                    </div>
                    <button
                        type="button"
                        className="toast-dismiss-btn"
                        onClick={() => { setToast(null); if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }}
                        aria-label="Dismiss notification"
                    >
                        ×
                    </button>
                </div>
            )}
        </div>
    );
};

// Helper icon wrapper for building/hospital
const Building2Hospital = ({ size, className }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M6 18h12" />
        <path d="M6 22h12" />
        <rect width="16" height="20" x="4" y="2" rx="2" />
        <path d="M10 6h4" />
        <path d="M12 4v4" />
        <path d="M8 12h.01" />
        <path d="M12 12h.01" />
        <path d="M16 12h.01" />
        <path d="M8 16h.01" />
        <path d="M12 16h.01" />
        <path d="M16 16h.01" />
    </svg>
);

export default PatientDashboard;
