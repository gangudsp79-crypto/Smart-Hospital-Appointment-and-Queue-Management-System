import React, { useState, useEffect } from "react";
import { 
    Stethoscope, 
    Heart, 
    Activity, 
    Brain, 
    Thermometer, 
    Sparkles, 
    Wind, 
    ShieldAlert, 
    Eye, 
    Baby, 
    User, 
    Phone, 
    Calendar, 
    Clock, 
    CheckCircle2, 
    AlertCircle, 
    Star, 
    Building2, 
    ArrowLeft, 
    ArrowRight,
    MapPin,
    AlertTriangle
} from "lucide-react";
import doctorService from "../services/doctorService";
import appointmentService from "../services/appointmentService";
import HospitalBlueprintViewer from "./HospitalBlueprintViewer";

/**
 * ==============================================================================
 * SYMPTOM INTAKE & DOCTOR MATCHER COMPONENT
 * ==============================================================================
 * Key capabilities:
 * 1. Takes patient information & symptom description ("what they are facing").
 * 2. Runs intelligent triage matcher to suggest the correct medical department.
 * 3. Finds and ranks qualified doctors in the chosen hospital according to problem.
 * 4. Books the appointment and generates real-time OPD Queue Token.
 */
export const SymptomDoctorMatcher = ({ 
    selectedHospital, 
    patientUser, 
    onBackToHospitals, 
    onAppointmentConfirmed 
}) => {
    // Patient Form States
    const [patientName, setPatientName] = useState(patientUser?.name || "");
    const [patientAge, setPatientAge] = useState(32);
    const [patientGender, setPatientGender] = useState("Male");
    const [patientPhone, setPatientPhone] = useState(patientUser?.phoneNumber || "+91 98450 12345");
    const [bloodGroup, setBloodGroup] = useState(patientUser?.bloodGroup || "O+");

    // Symptoms and Disease States
    const [symptomsInput, setSymptomsInput] = useState("");
    const [selectedQuickSymptom, setSelectedQuickSymptom] = useState(null);
    const [urgencyLevel, setUrgencyLevel] = useState("NORMAL");

    // Triage & Doctor Matching States
    const [commonSymptoms, setCommonSymptoms] = useState([]);
    const [triageData, setTriageData] = useState(null);
    const [activeFloorNumber, setActiveFloorNumber] = useState(3);
    const [matchedDoctors, setMatchedDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [isMatching, setIsMatching] = useState(false);
    const [isBooking, setIsBooking] = useState(false);
    const [bookingError, setBookingError] = useState("");
    const [existingTokenNotice, setExistingTokenNotice] = useState(null);
    const [bypassTimeCheck, setBypassTimeCheck] = useState(true); // Default true for testing convenience

    // Load common quick symptoms on mount
    useEffect(() => {
        const fetchCommonSymptoms = async () => {
            try {
                const list = await doctorService.getCommonSymptoms();
                setCommonSymptoms(list);
            } catch (err) {
                console.warn("Could not load common symptoms:", err);
            }
        };
        fetchCommonSymptoms();
    }, []);

    // Perform doctor matching whenever symptoms or hospital changes
    const runDoctorMatching = async (symptomsText) => {
        if (!selectedHospital) return;

        setIsMatching(true);
        try {
            const hospitalId = selectedHospital.id || selectedHospital._id;
            const res = await doctorService.matchDoctors({
                symptoms: symptomsText || "general checkup",
                hospitalId
            });

            setTriageData(res.triageResult);
            setActiveFloorNumber(res.floorNumber || res.triageResult?.floorNumber || 3);
            setMatchedDoctors(res.doctors || []);

            // Auto-select the top recommended doctor
            if (res.doctors && res.doctors.length > 0) {
                setSelectedDoctor(res.doctors[0]);
            }
        } catch (err) {
            console.error("Doctor matching failed:", err);
        } finally {
            setIsMatching(false);
        }
    };

    // User can click directly on a floor on the interactive blueprint
    const handleFloorSelectFromBlueprint = (floorNum) => {
        setActiveFloorNumber(floorNum);
        const floorDeptMap = {
            1: "Pregnancy & Women's Health",
            2: "Skin Rash & Itching",
            3: "Fever, Cold & Cough",
            4: "Heart & Organ Care",
            5: "Accident & Trauma Emergency"
        };
        const symptomTerm = floorDeptMap[floorNum] || "General Checkup";
        setSymptomsInput(symptomTerm);
        setSelectedQuickSymptom(null);
        runDoctorMatching(symptomTerm);
    };

    // Run initial doctor lookup for the hospital on mount
    useEffect(() => {
        runDoctorMatching(symptomsInput);
    }, [selectedHospital]);

    // Handle Quick Symptom Tag Click
    const handleQuickSymptomSelect = (item) => {
        setSelectedQuickSymptom(item.label);
        const combinedText = item.label;
        setSymptomsInput(combinedText);
        runDoctorMatching(combinedText);
    };

    // Handle Manual Symptom Input Change with debounce
    const handleSymptomsInputChange = (e) => {
        const val = e.target.value;
        setSymptomsInput(val);
        setSelectedQuickSymptom(null);

        // Run matching after short typing pause
        if (window._symptomMatchTimeout) clearTimeout(window._symptomMatchTimeout);
        window._symptomMatchTimeout = setTimeout(() => {
            runDoctorMatching(val);
        }, 500);
    };

    // Handle Final Appointment Booking & OPD Token Generation
    const handleConfirmBooking = async (overrideCancel = false) => {
        if (!selectedDoctor) {
            setBookingError("Please select a doctor to book your consultation.");
            return;
        }

        if (selectedDoctor.isReady === false) {
            setBookingError(`Dr. ${selectedDoctor.name} is currently away / on break. Please select another doctor or try again shortly.`);
            return;
        }

        if (!symptomsInput.trim()) {
            setBookingError("Please describe the symptoms or disease you are facing.");
            return;
        }

        setIsBooking(true);
        setBookingError("");
        if (!overrideCancel) setExistingTokenNotice(null);

        try {
            const payload = {
                hospitalId: selectedHospital.id || selectedHospital._id,
                doctorId: selectedDoctor.id || selectedDoctor._id,
                symptomsDescription: symptomsInput,
                patientName,
                patientAge,
                patientGender,
                patientPhone,
                bloodGroup,
                urgencyLevel: triageData?.urgencyLevel || urgencyLevel,
                slotDate: "Today",
                bypassTimeCheck,
                cancelPreviousToken: overrideCancel
            };

            const result = await appointmentService.bookAppointment(payload);

            if (result.success && onAppointmentConfirmed) {
                onAppointmentConfirmed(result.data, result.activeQueueToken);
            }
        } catch (err) {
            const msg = err.message || "Failed to book appointment. Please try again.";
            setBookingError(msg);
            if (msg.toLowerCase().includes("active consultation token") || msg.toLowerCase().includes("multiple tokens") || msg.toLowerCase().includes("already hold")) {
                setExistingTokenNotice({
                    message: msg,
                    hospitalId: selectedHospital.id || selectedHospital._id
                });
            }
        } finally {
            setIsBooking(false);
        }
    };

    return (
        <div className="symptom-doctor-matcher-wrapper">
            {/* Top Navigation & Selected Hospital Badge */}
            <div className="matcher-header-bar">
                <button 
                    type="button" 
                    onClick={onBackToHospitals}
                    className="btn-back-nav"
                >
                    <ArrowLeft size={16} />
                    <span>Change Hospital</span>
                </button>

                {selectedHospital && (
                    <div className="selected-hospital-indicator">
                        <Building2 size={16} className="text-cyan-400" />
                        <div>
                            <span className="sub-label">Consulting At:</span>
                            <strong className="hosp-name">{selectedHospital.name}</strong>
                        </div>
                        <span className="distance-chip">{selectedHospital.distanceFormatted || "Nearby"}</span>
                    </div>
                )}
            </div>

            {/* Interactive Architectural 5-Floor Hospital Blueprint */}
            <HospitalBlueprintViewer 
                hospital={selectedHospital} 
                activeFloorNumber={activeFloorNumber} 
                selectedDoctor={selectedDoctor}
                onSelectFloor={handleFloorSelectFromBlueprint}
            />

            <div className="matcher-grid-layout">
                {/* LEFT COLUMN: Patient Details & Symptom Intake */}
                <div className="intake-form-column">
                    <div className="intake-card">
                        <div className="card-kicker-row">
                            <span className="step-badge">Step 2: Patient & Medical Problem</span>
                        </div>
                        <h3 className="intake-card-title">Describe Your Health Problem</h3>
                        <p className="intake-card-sub">
                            Enter the symptoms or disease you are experiencing. Our clinical triage system will match you to the right department & doctor.
                        </p>

                        {/* Patient Basic Info Row */}
                        <div className="patient-demographics-grid">
                            <div className="form-group">
                                <label className="form-label">Patient Name</label>
                                <input 
                                    type="text" 
                                    value={patientName} 
                                    onChange={(e) => setPatientName(e.target.value)}
                                    className="form-input" 
                                    placeholder="Full Name"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Age</label>
                                <input 
                                    type="number" 
                                    value={patientAge} 
                                    onChange={(e) => setPatientAge(e.target.value)}
                                    className="form-input" 
                                    min="1" 
                                    max="120"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Gender</label>
                                <select 
                                    value={patientGender} 
                                    onChange={(e) => setPatientGender(e.target.value)}
                                    className="form-select"
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Contact Phone</label>
                                <input 
                                    type="text" 
                                    value={patientPhone} 
                                    onChange={(e) => setPatientPhone(e.target.value)}
                                    className="form-input" 
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                        </div>

                        {/* Symptoms Free Text Box */}
                        <div className="form-group-full">
                            <label className="form-label flex-between">
                                <span>What problems are you facing? (Symptoms / Disease)</span>
                                <span className="label-tip">Type freely or choose common chips below</span>
                            </label>
                            <textarea 
                                rows={3}
                                value={symptomsInput}
                                onChange={handleSymptomsInputChange}
                                placeholder="e.g., I have sharp chest pain and palpitations since morning, feeling short of breath..."
                                className="symptoms-textarea"
                            />
                        </div>

                        {/* Quick Common Symptoms Chips */}
                        <div className="quick-symptoms-section">
                            <span className="quick-symptoms-title">Quick Select Medical Problem (Auto-Routes to Floor):</span>
                            <div className="symptoms-chips-container">
                                {commonSymptoms.map((sym, idx) => {
                                    const isSelected = selectedQuickSymptom === sym.label;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => handleQuickSymptomSelect(sym)}
                                            className={`symptom-chip-btn ${isSelected ? "active" : ""}`}
                                        >
                                            <Sparkles size={13} className="chip-icon" />
                                            <span>{sym.label}</span>
                                            {sym.floorBadge && (
                                                <span className="symptom-floor-pill">{sym.floorBadge}</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* AI / Algorithmic Clinical Triage Result Banner */}
                        {triageData && (
                            <div className={`clinical-triage-card ${triageData.isEmergency ? "urgent" : ""}`}>
                                <div className="triage-header">
                                    <div className="triage-badge-left">
                                        <Stethoscope size={16} />
                                        <span>CLINICAL TRIAGE MATCH</span>
                                    </div>
                                    <span className="confidence-pill">
                                        {triageData.matchConfidence}% Confidence Match
                                    </span>
                                </div>

                                <div className="triage-body">
                                    <div className="triage-dept-highlight">
                                        <span className="dept-label">Recommended Department:</span>
                                        <h4 className="dept-name">{triageData.primaryDepartment}</h4>
                                    </div>
                                    <p className="triage-guidance">{triageData.clinicalGuidance}</p>

                                    {triageData.isEmergency && (
                                        <div className="emergency-warning-box">
                                            <AlertTriangle size={18} className="text-red-400" />
                                            <span>Urgent symptoms detected. 24/7 Trauma Care is on standby.</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: Recommended Doctors List & Token Booking */}
                <div className="doctors-column">
                    <div className="doctors-card-header">
                        <div>
                            <span className="step-badge">Step 3: Doctor Selection</span>
                            <h3 className="doctors-title">Available Doctors for Your Condition</h3>
                            <p className="doctors-subtitle">
                                Showing doctors in <strong>{triageData?.primaryDepartment || "Selected Ward"}</strong> ready for OPD consultation.
                            </p>
                        </div>
                    </div>

                    {bookingError && (
                        <div className="booking-error-banner">
                            <AlertCircle size={16} />
                            <span>{bookingError}</span>
                        </div>
                    )}

                    {isMatching ? (
                        <div className="doctors-loading-state">
                            <div className="spinner-medical" />
                            <p>Analyzing symptoms and finding attending specialists...</p>
                        </div>
                    ) : matchedDoctors.length === 0 ? (
                        <div className="no-doctors-found">
                            <AlertCircle size={32} className="text-amber-400" />
                            <h4>No direct doctor found for this department today</h4>
                            <p>Our general medicine physicians can attend to your consultation immediately.</p>
                        </div>
                    ) : (
                        <div className="matched-doctors-list">
                            {matchedDoctors.map((doc) => {
                                const isSelected = selectedDoctor && (selectedDoctor.id === doc.id || selectedDoctor._id === doc._id);

                                return (
                                    <div 
                                        key={doc.id || doc._id}
                                        className={`doctor-profile-card ${isSelected ? "selected" : ""}`}
                                        onClick={() => setSelectedDoctor(doc)}
                                    >
                                        <div className="doctor-card-top">
                                            <div className="doctor-avatar-box">
                                                <img 
                                                    src={doc.profileImage} 
                                                    alt={doc.name} 
                                                    className="doctor-avatar-img"
                                                />
                                                <span className="doc-online-dot" />
                                            </div>

                                            <div className="doctor-info-box">
                                                <div className="doctor-match-badge-row flex items-center gap-2 flex-wrap">
                                                    <span className={`badge-match ${doc.isSpecialtyMatch ? "highlight" : ""}`}>
                                                        {doc.recommendationBadge || "Specialist"}
                                                    </span>

                                                    {doc.isReady === false ? (
                                                        <span className="badge-match bg-amber-950/80 text-amber-300 border border-amber-500/50">
                                                            On Break / Away
                                                        </span>
                                                    ) : (
                                                        <span className="badge-match bg-emerald-950/80 text-emerald-300 border border-emerald-500/50">
                                                            Ready & Attending
                                                        </span>
                                                    )}

                                                    <div className="doc-rating">
                                                        <Star size={13} className="star-filled" />
                                                        <strong>{doc.rating}</strong>
                                                        <span>({doc.totalReviews || 400})</span>
                                                    </div>
                                                </div>

                                                <h4 className="doc-name">{doc.name}</h4>
                                                <p className="doc-degrees">{doc.degrees}</p>
                                                <p className="doc-specialization">{doc.specialization}</p>

                                                <div className="doc-room-row flex items-center gap-3 text-xs text-slate-300">
                                                    <div className="flex items-center gap-1">
                                                        <MapPin size={13} className="room-icon text-cyan-400" />
                                                        <span>{doc.roomNumber}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1 text-slate-400">
                                                        <Clock size={12} className="text-amber-400" />
                                                        <span>Hours: {doc.opdTimings || "10:00 AM - 04:00 PM"}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Doctor Queue & OPD Details */}
                                        <div className="doc-queue-strip">
                                            <div className="queue-stat-item">
                                                <span className="queue-label">Current Token In Room</span>
                                                <strong className="queue-val">{doc.currentTokenInRoom || "01"}</strong>
                                            </div>

                                            <div className="queue-stat-item highlight">
                                                <span className="queue-label">Your Ordered Token</span>
                                                <strong className="queue-val text-cyan-400">{doc.nextTokenNumber || "Next"}</strong>
                                            </div>

                                            <div className="queue-stat-item">
                                                <span className="queue-label">Est. Waiting</span>
                                                <strong className="queue-val text-emerald-400">~{doc.estimatedWaitMinutes || 8} Mins</strong>
                                            </div>

                                            <div className="queue-stat-item">
                                                <span className="queue-label">OPD Fee</span>
                                                <strong className="queue-val">₹{doc.consultationFee || 500}</strong>
                                            </div>
                                        </div>

                                        {/* Select Radio / Action */}
                                        <div className="doc-select-action">
                                            <button 
                                                type="button" 
                                                className={`btn-select-doctor ${isSelected ? "active" : ""} ${doc.isReady === false ? "opacity-50 cursor-not-allowed" : ""}`}
                                                disabled={doc.isReady === false}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (doc.isReady !== false) {
                                                        setSelectedDoctor(doc);
                                                    }
                                                }}
                                            >
                                                {doc.isReady === false ? (
                                                    <span>Doctor Temporarily Away</span>
                                                ) : isSelected ? (
                                                    <>
                                                        <CheckCircle2 size={16} />
                                                        <span>Selected for Consultation</span>
                                                    </>
                                                ) : (
                                                    <span>Select This Doctor</span>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Operational Hours Notice & Test Mode Toggle */}
                    <div className="mt-3 p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-between flex-wrap gap-2 text-xs">
                        <div className="flex items-center gap-2 text-slate-300">
                            <Clock size={15} className="text-amber-400" />
                            <span>
                                <strong>Token Assignment Hours:</strong> 09:00 AM to 03:30 PM (Doctor OPD: 10:00 AM - 04:00 PM)
                            </span>
                        </div>
                        <label className="flex items-center gap-2 text-cyan-300 cursor-pointer font-medium">
                            <input 
                                type="checkbox" 
                                checked={bypassTimeCheck} 
                                onChange={(e) => setBypassTimeCheck(e.target.checked)} 
                                className="accent-cyan-400"
                            />
                            <span>Test Mode: Ignore Operating Hours Limit</span>
                        </label>
                    </div>

                    {/* Single Token Policy Alert Banner with 1-Click Release & Rebook */}
                    {existingTokenNotice && (
                        <div className="mt-3 p-3 rounded-xl bg-amber-950/80 border border-amber-500/50 text-amber-200 text-xs flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <AlertTriangle size={20} className="text-amber-400 shrink-0" />
                                <div>
                                    <strong>Active Token Held:</strong>
                                    <p className="text-[11px] text-amber-300">{existingTokenNotice.message}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleConfirmBooking(true)}
                                disabled={isBooking}
                                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shrink-0 transition"
                            >
                                Release Old & Book New
                            </button>
                        </div>
                    )}

                    {bookingError && !existingTokenNotice && (
                        <div className="mt-3 p-3 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2">
                            <AlertCircle size={18} className="text-rose-400 shrink-0" />
                            <span>{bookingError}</span>
                        </div>
                    )}

                    {/* Final Confirm Booking CTA */}
                    {selectedDoctor && (
                        <div className="booking-confirmation-bar">
                            <div className="booking-summary-text">
                                <span className="summary-label">Selected Doctor:</span>
                                <h4 className="summary-doctor-name">{selectedDoctor.name}</h4>
                                <p className="summary-sub">
                                    Assigned Token: <strong>{selectedDoctor.nextTokenNumber || "Next In Line"}</strong> • {selectedDoctor.roomNumber}
                                </p>
                            </div>

                            <button 
                                type="button" 
                                onClick={() => handleConfirmBooking()}
                                className={`btn-confirm-appointment ${isBooking ? "loading" : ""}`}
                                disabled={isBooking || selectedDoctor.isReady === false}
                            >
                                <CheckCircle2 size={18} />
                                <span>{isBooking ? "Generating Ordered OPD Token..." : "Confirm & Generate Live Queue Token"}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SymptomDoctorMatcher;

