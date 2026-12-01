import React, { useState, useEffect } from "react";
import { 
    Stethoscope, 
    User, 
    Activity, 
    Clock, 
    ArrowRight, 
    FlaskConical, 
    Pill, 
    CheckCircle2, 
    AlertCircle, 
    Send, 
    Plus, 
    Trash2, 
    Sparkles, 
    RefreshCw, 
    FileText,
    LogOut,
    Building2,
    Power,
    Check,
    AlertTriangle
} from "lucide-react";
import clinicalService from "../../services/clinicalService";
import doctorService from "../../services/doctorService";
import appointmentService from "../../services/appointmentService";
import audioAlert from "../../utils/audioAlert";
import useAuth from "../../hooks/useAuth";
import DoctorLoginModal from "./DoctorLoginModal";

export const DoctorOpdDesk = () => {
    const { doctor: authDoctor, logoutDoctor } = useAuth();

    // Current Doctor session
    const [currentDoctor, setCurrentDoctor] = useState(() => {
        if (authDoctor) return authDoctor;
        try {
            const saved = localStorage.getItem("smart_hospital_doctor_profile");
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    });

    useEffect(() => {
        if (authDoctor) {
            setCurrentDoctor(authDoctor);
            setIsDoctorReady(authDoctor.isReady !== false);
        }
    }, [authDoctor]);

    const [showLoginModal, setShowLoginModal] = useState(!currentDoctor);
    const [isDoctorReady, setIsDoctorReady] = useState(currentDoctor ? currentDoctor.isReady !== false : true);
    const [isTogglingReady, setIsTogglingReady] = useState(false);

    const [queue, setQueue] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentTokenInRoom, setCurrentTokenInRoom] = useState(currentDoctor?.currentTokenInRoom || "GM-01");
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    // Consultation Workspace State
    const [diagnosis, setDiagnosis] = useState("");
    const [clinicalNotes, setClinicalNotes] = useState("");
    const [bp, setBp] = useState("120/80");
    const [pulse, setPulse] = useState("74");
    const [temp, setTemp] = useState("98.4");
    const [spo2, setSpo2] = useState("99");

    // Lab Order Branch
    const [needsLabTest, setNeedsLabTest] = useState(false);
    const [labDepartment, setLabDepartment] = useState("Hematology & Pathology");
    const [selectedTests, setSelectedTests] = useState(["Complete Blood Count (CBC)"]);
    const [labUrgency, setLabUrgency] = useState("ROUTINE");

    // E-Prescription Branch
    const [medicines, setMedicines] = useState([
        {
            medicineName: "Paracetamol (Dolo 650mg)",
            strength: "650 mg",
            dosageSchedule: "1-0-1 (After meals)",
            durationDays: "3 Days",
            instructions: "Take after food with warm water."
        },
        {
            medicineName: "Amoxicillin & Clavulanate (Augmentin 625mg)",
            strength: "625 mg",
            dosageSchedule: "1-0-1 (After breakfast & dinner)",
            durationDays: "5 Days",
            instructions: "Complete full antibiotic course."
        }
    ]);

    const [statusMessage, setStatusMessage] = useState(null);

    // Fetch doctor queue
    const doctorId = currentDoctor?.id || currentDoctor?._id || "doc_apollo_rajesh";

    const loadQueue = async (quiet = false) => {
        if (!quiet) setIsLoading(true);
        try {
            const res = await clinicalService.getDoctorQueue(doctorId);
            if (res.data) {
                setQueue(res.data);
                if (res.data.length > 0 && !selectedAppointment) {
                    setSelectedAppointment(res.data[0]);
                } else if (selectedAppointment) {
                    // Refresh selected appointment details if updated (e.g. LAB_COMPLETED)
                    const updated = res.data.find(a => (a._id || a.id) === (selectedAppointment._id || selectedAppointment.id));
                    if (updated) setSelectedAppointment(updated);
                }
            }
        } catch (err) {
            console.warn("Could not load doctor queue:", err);
        } finally {
            if (!quiet) setIsLoading(false);
        }
    };

    useEffect(() => {
        if (currentDoctor) {
            loadQueue();
            // Polling interval every 3 seconds for real-time consultation telemetry
            const interval = setInterval(() => {
                loadQueue(true);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [currentDoctor?.id || currentDoctor?._id]);

    // Handle Doctor Login Success
    const handleLoginSuccess = (doc) => {
        setCurrentDoctor(doc);
        setIsDoctorReady(doc.isReady !== false);
        setCurrentTokenInRoom(doc.currentTokenInRoom || "01");
        setShowLoginModal(false);
        setStatusMessage({
            type: "success",
            text: `Welcome, ${doc.name}! Signed in to ${doc.hospitalName || doc.hospitalId}.`
        });
    };

    // Handle Doctor Logout / Switch
    const handleDoctorLogout = () => {
        if (logoutDoctor) {
            logoutDoctor();
        } else {
            localStorage.removeItem("smart_hospital_doctor_profile");
            localStorage.removeItem("smart_hospital_doctor_token");
        }
        setCurrentDoctor(null);
        setSelectedAppointment(null);
        setQueue([]);
        setShowLoginModal(true);
    };

    // Toggle Doctor Ready (Attending vs On Break)
    const handleToggleReady = async () => {
        if (!currentDoctor) return;
        setIsTogglingReady(true);
        const newReadyState = !isDoctorReady;
        try {
            await doctorService.toggleDoctorReady(doctorId, newReadyState);
            setIsDoctorReady(newReadyState);
            const updatedProfile = { ...currentDoctor, isReady: newReadyState };
            setCurrentDoctor(updatedProfile);
            localStorage.setItem("smart_hospital_doctor_profile", JSON.stringify(updatedProfile));
            setStatusMessage({
                type: "success",
                text: newReadyState
                    ? "🟢 Doctor is READY: OPD consultation desk active & accepting patient tokens."
                    : "⏸️ Doctor marked AWAY / ON BREAK: Patient token assignment is temporarily paused for this doctor."
            });
        } catch (err) {
            console.warn("Server status toggle:", err.message);
            // Local resilient state update
            setIsDoctorReady(newReadyState);
            const updatedProfile = { ...currentDoctor, isReady: newReadyState };
            setCurrentDoctor(updatedProfile);
            localStorage.setItem("smart_hospital_doctor_profile", JSON.stringify(updatedProfile));
            setStatusMessage({
                type: "success",
                text: newReadyState
                    ? "🟢 Doctor is READY: OPD consultation desk active & accepting patient tokens."
                    : "⏸️ Doctor marked AWAY / ON BREAK: Patient token assignment is temporarily paused for this doctor."
            });
        } finally {
            setIsTogglingReady(false);
        }
    };

    // Quick sample request creation for testing this doctor
    const handleCreateSamplePatient = async () => {
        try {
            setStatusMessage({ type: "info", text: "Generating sample patient request..." });
            const samplePayload = {
                hospitalId: currentDoctor?.hospitalId || "hosp_apollo_mysuru",
                doctorId: doctorId,
                symptomsDescription: "Acute high fever, persistent dry cough and body chills for 3 days",
                patientName: "Robert Evans (Demo Patient)",
                patientAge: 38,
                patientGender: "Male",
                patientPhone: "+1 (555) 438-9902",
                bloodGroup: "B+",
                urgencyLevel: "HIGH",
                slotDate: "Today",
                bypassTimeCheck: true,
                cancelPreviousToken: true
            };
            await appointmentService.bookAppointment(samplePayload);
            await loadQueue();
            setStatusMessage({ 
                type: "success", 
                text: `✅ Patient consultation request successfully booked and queued for ${currentDoctor?.name}!` 
            });
        } catch (e) {
            setStatusMessage({ type: "error", text: e.message || "Failed to create sample request" });
        }
    };

    // Advance queue (triggers wait-time recalculation & 10-Minute Prior Alert)
    const handleAdvanceQueue = async () => {
        try {
            const res = await clinicalService.advanceDoctorQueue(doctorId);
            if (res.data) {
                setCurrentTokenInRoom(res.data.currentTokenInRoom);
                audioAlert.playTenMinuteChime();
                setStatusMessage({
                    type: "success",
                    text: `Queue advanced to ${res.data.currentTokenInRoom}. 10-minute notifications dispatched for upcoming patients!`
                });
                await loadQueue();
            }
        } catch (err) {
            setStatusMessage({ type: "error", text: err.message || "Failed to advance queue" });
        }
    };

    // Quick diagnosis chip click
    const handleQuickDiagnosis = (diagText) => {
        setDiagnosis(diagText);
        setClinicalNotes(`Patient evaluated for ${diagText}. Clinical examination completed. Rest recommended for 3 days. Drink plenty of fluids.`);
    };

    // Toggle test selection
    const toggleTest = (testName) => {
        if (selectedTests.includes(testName)) {
            setSelectedTests(selectedTests.filter(t => t !== testName));
        } else {
            setSelectedTests([...selectedTests, testName]);
        }
    };

    // Add empty medicine row
    const addMedicineRow = () => {
        setMedicines([
            ...medicines,
            {
                medicineName: "",
                strength: "",
                dosageSchedule: "1-0-1 (After food)",
                durationDays: "5 Days",
                instructions: "Take after meals."
            }
        ]);
    };

    // Update medicine row
    const updateMedicineRow = (index, field, value) => {
        const copy = [...medicines];
        copy[index][field] = value;
        setMedicines(copy);
    };

    // Remove medicine row
    const removeMedicineRow = (index) => {
        setMedicines(medicines.filter((_, i) => i !== index));
    };

    // Dispatch Lab Order Online
    const handleOrderLab = async () => {
        if (!selectedAppointment) return;
        if (selectedTests.length === 0) {
            alert("Please select at least one laboratory test.");
            return;
        }

        try {
            await clinicalService.orderLabTests({
                appointmentId: selectedAppointment._id || selectedAppointment.id,
                labDepartment,
                tests: selectedTests,
                urgency: labUrgency,
                clinicalIndication: diagnosis || selectedAppointment.symptomsDescription
            });

            audioAlert.playTenMinuteChime();
            setStatusMessage({
                type: "success",
                text: `🔬 Lab test order transmitted online to ${labDepartment}! Patient has been notified. You can view the order in the Diagnostic Lab Desk.`
            });
            await loadQueue();
        } catch (err) {
            setStatusMessage({ type: "error", text: err.message || "Failed to order lab tests" });
        }
    };

    // Sign and Send E-Prescription to Pharmacy Online
    const handleSendPrescription = async () => {
        if (!selectedAppointment) return;
        if (!diagnosis) {
            alert("Please enter a Diagnosis before prescribing medications.");
            return;
        }
        if (medicines.length === 0) {
            alert("Please add at least one medication.");
            return;
        }

        try {
            // First save consultation report with doctor notes and precautions
            await clinicalService.submitConsultationReport(selectedAppointment._id || selectedAppointment.id, {
                diagnosis,
                clinicalNotes,
                vitalSigns: { bp, pulse, temp, spo2 }
            });

            // Then send prescription online to pharmacy
            await clinicalService.prescribeMedications({
                appointmentId: selectedAppointment._id || selectedAppointment.id,
                diagnosisSummary: diagnosis,
                doctorNotes: clinicalNotes,
                medicines
            });

            audioAlert.playPharmacyReadyChime();
            setStatusMessage({
                type: "success",
                text: "💊 Digital E-Prescription & report transmitted directly to Hospital Pharmacy / Medical store online! Ready for fulfillment."
            });
            await loadQueue();
        } catch (err) {
            setStatusMessage({ type: "error", text: err.message || "Failed to transmit prescription" });
        }
    };

    return (
        <div className="doctor-desk-container">
            {/* Modal for Doctor Login / OTP verification */}
            {showLoginModal && (
                <DoctorLoginModal 
                    onLoginSuccess={handleLoginSuccess}
                    onClose={() => {
                        if (currentDoctor) setShowLoginModal(false);
                    }}
                />
            )}

            {/* Doctor Header Banner */}
            <div className="doctor-header-card">
                <div className="flex items-center gap-4">
                    <div className="doctor-avatar-box">
                        <Stethoscope size={32} className="text-emerald-400" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="badge-room-pill">{currentDoctor?.roomNumber || "Room A-301"}</span>
                            <span className="badge-dept-pill">{currentDoctor?.department || "General Medicine"}</span>
                            <span className="text-xs text-slate-400">
                                Floor {currentDoctor?.floorNumber || 3} • {currentDoctor?.wing || "Main Wing"}
                            </span>
                        </div>
                        <h2 className="doctor-name-heading">{currentDoctor?.name || "Attending Doctor Desk"}</h2>
                        <p className="doctor-sub-info">
                            <Building2 size={13} className="inline mr-1 text-cyan-400" />
                            {currentDoctor?.hospitalName || "Mysuru Healthcare Network"} • {currentDoctor?.degrees || "MBBS, MD"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                    {/* Doctor Ready (ON / OFF) Toggle Switch */}
                    <div 
                        onClick={!isTogglingReady ? handleToggleReady : undefined}
                        className={`doctor-ready-switch-wrapper cursor-pointer select-none transition ${isDoctorReady ? "ready" : "off"}`}
                        title="Click to toggle doctor presence (ON / OFF) for patient consultations"
                    >
                        <div className="flex flex-col text-right">
                            <span className="text-xs font-bold">
                                {isDoctorReady ? "🟢 DOCTOR READY (ON)" : "⏸️ AWAY / BREAK (OFF)"}
                            </span>
                            <span className="text-[10px] text-slate-400">
                                {isDoctorReady ? "Accepting Patients" : "Booking Paused"}
                            </span>
                        </div>
                        <button 
                            type="button"
                            disabled={isTogglingReady}
                            aria-label="Toggle doctor readiness"
                            className={`w-12 h-6 flex items-center rounded-full p-1 transition duration-300 ${isDoctorReady ? "bg-emerald-500 justify-end" : "bg-slate-600 justify-start"}`}
                        >
                            <span className="w-4 h-4 rounded-full bg-white shadow-md transform transition" />
                        </button>
                    </div>

                    <div className="token-call-box">
                        <span className="token-call-label">CURRENT IN ROOM</span>
                        <div className="token-call-number">{currentTokenInRoom}</div>
                    </div>

                    <button 
                        type="button"
                        onClick={handleAdvanceQueue}
                        className="btn-call-next-token"
                        title="Call the next patient in line and trigger 10-minute notifications"
                    >
                        <RefreshCw size={17} />
                        <span>Call Next</span>
                    </button>

                    {/* Dedicated Doctor Logout Button */}
                    <button 
                        type="button" 
                        onClick={handleDoctorLogout} 
                        className="px-3 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-500/50 flex items-center gap-1.5 transition text-xs font-bold shadow-sm"
                        title="Sign Out of Doctor Session"
                    >
                        <LogOut size={15} />
                        <span>Doctor Logout</span>
                    </button>
                </div>
            </div>

            {/* Status Feedback Banner */}
            {statusMessage && (
                <div className={`status-feedback-banner ${statusMessage.type} mb-4 flex items-center justify-between`}>
                    <div className="flex items-center gap-2">
                        {statusMessage.type === "success" && <CheckCircle2 size={18} className="text-emerald-400" />}
                        {statusMessage.type === "error" && <AlertCircle size={18} className="text-rose-400" />}
                        {statusMessage.type === "info" && <Sparkles size={18} className="text-cyan-400" />}
                        <span className="text-xs font-medium">{statusMessage.text}</span>
                    </div>
                    <button 
                        onClick={() => setStatusMessage(null)}
                        className="text-slate-400 hover:text-white text-xs ml-3"
                    >
                        ✕
                    </button>
                </div>
            )}

            {/* Doctor Away Alert Banner */}
            {!isDoctorReady && (
                <div className="status-feedback-banner error mb-4 flex items-center gap-2 bg-amber-950/70 border-amber-500/50 text-amber-200">
                    <AlertTriangle size={18} className="text-amber-400" />
                    <span className="text-xs">
                        <strong>Doctor Status is OFF-DUTY:</strong> Patient token booking is currently paused for this doctor until toggled ON.
                    </span>
                </div>
            )}

            {/* Main Doctor Grid */}
            <div className="doctor-grid">
                {/* Left Column: Waiting Patient Queue */}
                <div className="doctor-queue-column">
                    <div className="queue-list-header flex items-center justify-between">
                        <h3 className="queue-column-title">Today's OPD Queue</h3>
                        <span className="badge-queue-count">{queue.length} Patients</span>
                    </div>

                    <div className="queue-cards-stream">
                        {queue.length === 0 ? (
                            <div className="p-5 text-center rounded-2xl bg-slate-900/60 border border-slate-800 text-slate-400">
                                <Clock size={32} className="mx-auto mb-2 text-slate-600" />
                                <h4 className="text-xs font-bold text-slate-200 mb-1">Queue is Currently Clear</h4>
                                <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
                                    No patient requests in queue right now for {currentDoctor?.name || "this doctor"}.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleCreateSamplePatient}
                                    className="px-3 py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-xs font-bold inline-flex items-center gap-1.5 transition"
                                >
                                    <Plus size={14} />
                                    <span>+ Add Sample Patient to Queue</span>
                                </button>
                            </div>
                        ) : (
                            queue.map((apt) => {
                                const isSelected = selectedAppointment && (selectedAppointment._id === apt._id || selectedAppointment.tokenNumber === apt.tokenNumber);
                                const isCallingSoon = apt.status === "CALLING_SOON";
                                const isLab = apt.status === "LAB_ORDERED" || apt.status === "LAB_COMPLETED";
                                const isRx = apt.status === "SENT_TO_PHARMACY" || apt.status === "READY_FOR_PICKUP";

                                return (
                                    <div 
                                        key={apt._id || apt.tokenNumber}
                                        onClick={() => setSelectedAppointment(apt)}
                                        className={`doctor-patient-queue-card ${isSelected ? "selected" : ""} ${isCallingSoon ? "calling-soon" : ""}`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="token-tag-bold">{apt.tokenNumber}</div>
                                            <span className={`status-tag-micro status-${apt.status}`}>
                                                {apt.status}
                                            </span>
                                        </div>

                                        <h4 className="patient-name-micro">{apt.patientName}</h4>
                                        <p className="patient-meta-micro">
                                            MRN: {apt.medicalRecordNumber} • Age: {apt.patientAge} • {apt.patientGender}
                                        </p>
                                        <p className="patient-symptom-quote">
                                            "{apt.symptomsDescription}"
                                        </p>

                                        <div className="queue-eta-row">
                                            <Clock size={12} className="inline mr-1 text-amber-400" />
                                            <span>Est. Wait: <strong>~{apt.estimatedWaitMinutes || 0} mins</strong></span>
                                            {isCallingSoon && <span className="alert-badge-10m">10-Min Alert Sent</span>}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right Column: Active Patient Consultation Workspace */}
                <div className="doctor-workspace-column">
                    {selectedAppointment ? (
                        <div className="consultation-form-card">
                            {/* Patient Banner */}
                            <div className="active-patient-header">
                                <div>
                                    <span className="active-patient-badge">ACTIVE CONSULTATION</span>
                                    <h3 className="active-patient-name">
                                        {selectedAppointment.patientName} 
                                        <span className="token-paren"> (Token: {selectedAppointment.tokenNumber})</span>
                                    </h3>
                                    <p className="active-patient-details">
                                        MRN: <strong>{selectedAppointment.medicalRecordNumber}</strong> • 
                                        Blood Group: <strong>{selectedAppointment.bloodGroup || "O+"}</strong> • 
                                        Phone: {selectedAppointment.patientPhone || "+1 (555) 000-0000"}
                                    </p>
                                </div>

                                <div className="active-patient-status-box">
                                    <span className="text-xs uppercase text-slate-400">Current Phase</span>
                                    <strong className="text-emerald-400">{selectedAppointment.status}</strong>
                                </div>
                            </div>

                            {/* Section 1: Patient Symptoms & Vitals Intake */}
                            <div className="consultation-section">
                                <h4 className="section-label">1. Reported Problem & Clinical Vitals</h4>
                                <div className="symptoms-quote-banner">
                                    <strong>Patient Problem:</strong> "{selectedAppointment.symptomsDescription}"
                                </div>

                                <div className="vitals-input-grid">
                                    <div className="vital-input-group">
                                        <label>Blood Pressure (BP)</label>
                                        <input 
                                            type="text" 
                                            value={bp} 
                                            onChange={(e) => setBp(e.target.value)} 
                                            placeholder="120/80 mmHg" 
                                        />
                                    </div>
                                    <div className="vital-input-group">
                                        <label>Pulse / Heart Rate</label>
                                        <input 
                                            type="text" 
                                            value={pulse} 
                                            onChange={(e) => setPulse(e.target.value)} 
                                            placeholder="78 bpm" 
                                        />
                                    </div>
                                    <div className="vital-input-group">
                                        <label>Body Temperature</label>
                                        <input 
                                            type="text" 
                                            value={temp} 
                                            onChange={(e) => setTemp(e.target.value)} 
                                            placeholder="98.6 °F" 
                                        />
                                    </div>
                                    <div className="vital-input-group">
                                        <label>Oxygen SpO2</label>
                                        <input 
                                            type="text" 
                                            value={spo2} 
                                            onChange={(e) => setSpo2(e.target.value)} 
                                            placeholder="99 %" 
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 2: Doctor Diagnosis & Precautions Notes */}
                            <div className="consultation-section">
                                <h4 className="section-label">2. Doctor's Clinical Diagnosis & Patient Precautions</h4>
                                <div className="quick-diagnosis-chips">
                                    <span className="text-xs text-slate-400 self-center">Quick Match:</span>
                                    {["Acute Viral Fever", "Seasonal Flu & Bronchitis", "Type 2 Diabetes Mellitus", "Hypertension", "Acute Angina"].map(chip => (
                                        <button 
                                            key={chip} 
                                            type="button" 
                                            onClick={() => handleQuickDiagnosis(chip)}
                                            className="diagnosis-chip-btn"
                                        >
                                            + {chip}
                                        </button>
                                    ))}
                                </div>

                                <div className="form-group mb-3">
                                    <label>Confirmed Clinical Diagnosis</label>
                                    <input 
                                        type="text" 
                                        value={diagnosis} 
                                        onChange={(e) => setDiagnosis(e.target.value)} 
                                        placeholder="e.g. Acute Viral Fever with Upper Respiratory Tract Infection"
                                        className="input-clinical-diagnosis"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Doctor's Examination Notes & Patient Precautions</label>
                                    <textarea 
                                        rows={3} 
                                        value={clinicalNotes} 
                                        onChange={(e) => setClinicalNotes(e.target.value)} 
                                        placeholder="Enter clinical examination notes, instructions for patient (e.g. complete rest, avoid cold fluids, follow up in 3 days)..."
                                        className="textarea-clinical-notes"
                                    />
                                </div>
                            </div>

                            {/* Section 3: Diagnostic Lab Order (Send to Lab or Skip) */}
                            <div className="consultation-section">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="section-label flex items-center gap-2">
                                        <FlaskConical size={16} className="text-purple-400" />
                                        <span>3. Diagnostic Laboratory Investigation (Send to Lab)</span>
                                    </h4>
                                    <label className="toggle-label flex items-center gap-2 cursor-pointer bg-slate-900 px-3 py-1.5 rounded-lg border border-purple-500/30">
                                        <input 
                                            type="checkbox" 
                                            checked={needsLabTest} 
                                            onChange={(e) => setNeedsLabTest(e.target.checked)} 
                                            className="accent-purple-400"
                                        />
                                        <span className="text-xs font-semibold text-purple-300">Requires Diagnostic Lab Tests</span>
                                    </label>
                                </div>

                                {needsLabTest && (
                                    <div className="lab-order-box mt-3 p-4 rounded-xl bg-purple-950/20 border border-purple-500/30">
                                        <div className="lab-fields-row mb-3 flex gap-3">
                                            <div className="form-group flex-1">
                                                <label className="text-xs text-slate-300 mb-1 block">Target Diagnostic Lab Department</label>
                                                <select 
                                                    value={labDepartment} 
                                                    onChange={(e) => setLabDepartment(e.target.value)}
                                                    className="select-lab-dept w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                                                >
                                                    <option>Hematology & Pathology</option>
                                                    <option>Biochemistry & Metabolic</option>
                                                    <option>Radiology & Imaging</option>
                                                    <option>Cardiology & Diagnostics</option>
                                                </select>
                                            </div>

                                            <div className="form-group w-40">
                                                <label className="text-xs text-slate-300 mb-1 block">Urgency</label>
                                                <select 
                                                    value={labUrgency} 
                                                    onChange={(e) => setLabUrgency(e.target.value)}
                                                    className="select-lab-urgency w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                                                >
                                                    <option value="ROUTINE">Routine</option>
                                                    <option value="STAT_URGENT">STAT / Urgent</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="tests-picker-grid mb-3">
                                            {[
                                                "Complete Blood Count (CBC)",
                                                "C-Reactive Protein (CRP)",
                                                "Fasting Blood Glucose (FBS)",
                                                "Lipid Profile Comprehensive",
                                                "Chest X-Ray (PA View)",
                                                "12-Lead Electrocardiogram (ECG)",
                                                "Liver Function Panel (LFT)",
                                                "Renal Kidney Panel (KFT)"
                                            ].map(t => (
                                                <label 
                                                    key={t} 
                                                    className={`test-checkbox-card ${selectedTests.includes(t) ? "active" : ""}`}
                                                >
                                                    <input 
                                                        type="checkbox" 
                                                        checked={selectedTests.includes(t)} 
                                                        onChange={() => toggleTest(t)} 
                                                    />
                                                    <span>{t}</span>
                                                </label>
                                            ))}
                                        </div>

                                        <div className="flex justify-end">
                                            <button 
                                                type="button" 
                                                onClick={handleOrderLab}
                                                className="btn-transmit-lab-order py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition"
                                            >
                                                <FlaskConical size={16} />
                                                <span>Transmit Lab Order Online to Lab</span>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* If Lab Order was already completed and returned */}
                                {selectedAppointment.status === "LAB_COMPLETED" && (
                                    <div className="returned-lab-report-card mt-3">
                                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-emerald-500/20">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle2 size={20} className="text-emerald-400" />
                                                <strong className="text-sm text-emerald-300">
                                                    Laboratory Diagnostic Findings Verified & Returned Online
                                                </strong>
                                            </div>
                                            <span className="text-xs text-slate-300 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                                                By: {selectedAppointment.labOrderSummary?.technicianName || "Central Pathology Lab"}
                                            </span>
                                        </div>

                                        {selectedAppointment.labOrderSummary?.tests && selectedAppointment.labOrderSummary.tests.length > 0 && (
                                            <table className="lab-results-summary-table">
                                                <thead>
                                                    <tr>
                                                        <th>Diagnostic Test</th>
                                                        <th>Patient Finding / Value</th>
                                                        <th>Standard Reference</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {selectedAppointment.labOrderSummary.tests.map((t, idx) => (
                                                        <tr key={idx}>
                                                            <td className="font-semibold text-slate-200">{t.testName}</td>
                                                            <td className={t.isAbnormal ? "lab-val-abnormal" : "lab-val-normal"}>
                                                                {t.resultValue}
                                                            </td>
                                                            <td className="text-slate-400">{t.referenceRange || "Standard"}</td>
                                                            <td>
                                                                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${t.isAbnormal ? "bg-rose-950 text-rose-300 border border-rose-500/40" : "bg-emerald-950 text-emerald-300 border border-emerald-500/40"}`}>
                                                                    {t.isAbnormal ? "ABNORMAL" : "NORMAL"}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        )}

                                        {selectedAppointment.labOrderSummary?.technicianRemarks && (
                                            <div className="mt-3 p-2.5 rounded bg-slate-900/70 border border-slate-700/50 text-xs text-slate-300">
                                                <strong className="text-slate-200">Technician Remarks: </strong>
                                                <span>{selectedAppointment.labOrderSummary.technicianRemarks}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Section 4: E-Prescription & Online Pharmacy / Medical Store Transmission */}
                            <div className="consultation-section">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="section-label flex items-center gap-2">
                                        <Pill size={16} className="text-amber-400" />
                                        <span>4. Electronic Prescription & Medicines (Send to Medical / Pharmacy)</span>
                                    </h4>
                                    <button 
                                        type="button" 
                                        onClick={addMedicineRow}
                                        className="btn-add-medicine-tiny"
                                    >
                                        <Plus size={14} />
                                        <span>Add Tablet</span>
                                    </button>
                                </div>

                                <div className="prescription-table-wrapper">
                                    <table className="prescription-edit-table">
                                        <thead>
                                            <tr>
                                                <th>Medicine / Tablet Name</th>
                                                <th>Dosage Timing</th>
                                                <th>Duration</th>
                                                <th>Instructions</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {medicines.map((m, idx) => (
                                                <tr key={idx}>
                                                    <td>
                                                        <input 
                                                            type="text" 
                                                            value={m.medicineName} 
                                                            onChange={(e) => updateMedicineRow(idx, "medicineName", e.target.value)}
                                                            placeholder="Tablet name & strength"
                                                            className="table-input"
                                                        />
                                                    </td>
                                                    <td>
                                                        <input 
                                                            type="text" 
                                                            value={m.dosageSchedule} 
                                                            onChange={(e) => updateMedicineRow(idx, "dosageSchedule", e.target.value)}
                                                            placeholder="e.g. 1-0-1 after food"
                                                            className="table-input"
                                                        />
                                                    </td>
                                                    <td>
                                                        <input 
                                                            type="text" 
                                                            value={m.durationDays} 
                                                            onChange={(e) => updateMedicineRow(idx, "durationDays", e.target.value)}
                                                            placeholder="e.g. 5 Days"
                                                            className="table-input w-24"
                                                        />
                                                    </td>
                                                    <td>
                                                        <input 
                                                            type="text" 
                                                            value={m.instructions} 
                                                            onChange={(e) => updateMedicineRow(idx, "instructions", e.target.value)}
                                                            placeholder="Instructions"
                                                            className="table-input"
                                                        />
                                                    </td>
                                                    <td>
                                                        <button 
                                                            type="button" 
                                                            onClick={() => removeMedicineRow(idx)}
                                                            className="btn-delete-med"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="prescription-footer-bar">
                                    <div className="flex items-center gap-2 text-xs text-slate-400">
                                        <Sparkles size={14} className="text-cyan-400" />
                                        <span>Prescription transmits directly to Central Pharmacy queue to eliminate waiting lines.</span>
                                    </div>

                                    <button 
                                        type="button" 
                                        onClick={handleSendPrescription}
                                        className="btn-send-pharmacy-cta"
                                    >
                                        <Send size={16} />
                                        <span>Sign & Send Prescription to Medical (Pharmacy)</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-workspace-card">
                            <Stethoscope size={48} className="text-slate-600 mb-3" />
                            <h4>Select a Patient from the OPD Queue</h4>
                            <p>Choose any patient on the left to begin consultation, record diagnosis, or order lab tests.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DoctorOpdDesk;
