import React, { useState, useEffect } from "react";
import { 
    Pill, 
    CheckCircle2, 
    Clock, 
    Send, 
    PackageCheck, 
    Bell, 
    RefreshCw, 
    Sparkles, 
    AlertCircle, 
    Check, 
    ShieldCheck, 
    Printer,
    Building2
} from "lucide-react";
import clinicalService from "../../services/clinicalService";
import audioAlert from "../../utils/audioAlert";

export const PharmacyDesk = () => {
    // Zero-Login Hospital Isolation
    const HOSPITALS = [
        { id: "hosp_apollo_mysuru", name: "Apollo BGS Hospital", location: "Kuvempunagar" },
        { id: "hosp_narayana_mysuru", name: "Narayana Multispeciality", location: "Devanur" },
        { id: "hosp_manipal_mysuru", name: "Manipal Hospital", location: "Bannimantapa" }
    ];
    const [selectedHospitalId, setSelectedHospitalId] = useState("hosp_apollo_mysuru");

    const [queue, setQueue] = useState([]);
    const [selectedRx, setSelectedRx] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedCounter, setSelectedCounter] = useState("Counter 2 - Express Dispense");
    const [preparedChecklist, setPreparedChecklist] = useState({});
    const [feedback, setFeedback] = useState(null);

    const loadPharmacyQueue = async (quiet = false) => {
        if (!quiet) setIsLoading(true);
        try {
            const res = await clinicalService.getPharmacyQueue(selectedHospitalId);
            if (res.data) {
                setQueue(res.data);
                if (res.data.length > 0 && !selectedRx) {
                    setSelectedRx(res.data[0]);
                    initChecklist(res.data[0]);
                } else if (selectedRx) {
                    const match = res.data.find(r => (r._id || r.id) === (selectedRx._id || selectedRx.id));
                    if (match) setSelectedRx(match);
                }
            }
        } catch (err) {
            console.warn("Could not load pharmacy queue:", err);
        } finally {
            if (!quiet) setIsLoading(false);
        }
    };

    const initChecklist = (rx) => {
        const init = {};
        if (rx && rx.medicines) {
            rx.medicines.forEach(m => {
                init[m.medicineName] = rx.status === "READY_FOR_PICKUP" || rx.status === "DISPENSED";
            });
        }
        setPreparedChecklist(init);
        if (rx?.pharmacyCounter) {
            setSelectedCounter(rx.pharmacyCounter);
        }
    };

    useEffect(() => {
        loadPharmacyQueue();
        // 3-second live polling telemetry
        const interval = setInterval(() => {
            loadPharmacyQueue(true);
        }, 3000);
        return () => clearInterval(interval);
    }, [selectedHospitalId]);

    const handleHospitalChange = (hospId) => {
        setSelectedHospitalId(hospId);
        setSelectedRx(null);
        setQueue([]);
    };

    const handleSelectRx = (rx) => {
        setSelectedRx(rx);
        initChecklist(rx);
    };

    const togglePrepared = (medName) => {
        setPreparedChecklist(prev => ({
            ...prev,
            [medName]: !prev[medName]
        }));
    };

    // Step 1: Pharmacist starts packing tablets
    const handleStartPreparing = async () => {
        if (!selectedRx) return;
        try {
            const res = await clinicalService.preparePrescription(selectedRx._id || selectedRx.id);
            setFeedback({
                type: "success",
                text: "Medication packaging started. Pulling tablets from inventory shelves..."
            });
            await loadPharmacyQueue();
            if (res.data) setSelectedRx(res.data);
        } catch (err) {
            setFeedback({ type: "error", text: err.message || "Failed to start preparation" });
        }
    };

    // Step 2: Send Ready Notification to Patient (PROJECT END POINT)
    const handleSendReadyNotification = async () => {
        if (!selectedRx) return;

        try {
            const res = await clinicalService.markPrescriptionReady(
                selectedRx._id || selectedRx.id,
                selectedCounter
            );

            audioAlert.playPharmacyReadyChime();
            setFeedback({
                type: "success",
                text: `🏁 PROJECT END POINT REACHED: "Prescription Ready for Pickup" notification dispatched to Patient ${selectedRx.patientName}! Counter assigned: ${selectedCounter}.`
            });

            await loadPharmacyQueue();
            if (res.data) setSelectedRx(res.data);
        } catch (err) {
            setFeedback({ type: "error", text: err.message || "Failed to send ready notification" });
        }
    };

    // Step 3: Patient arrives and collects tablets
    const handleMarkDispensed = async () => {
        if (!selectedRx) return;
        try {
            const res = await clinicalService.markPrescriptionDispensed(selectedRx._id || selectedRx.id);
            setFeedback({
                type: "success",
                text: `Medications handed over to ${selectedRx.patientName}. Patient consultation cycle officially complete!`
            });
            await loadPharmacyQueue();
            if (res.data) setSelectedRx(res.data);
        } catch (err) {
            setFeedback({ type: "error", text: err.message || "Failed to mark dispensed" });
        }
    };

    const activeHospObj = HOSPITALS.find(h => h.id === selectedHospitalId);

    return (
        <div className="pharmacy-desk-container">
            {/* Pharmacy Header */}
            <div className="pharmacy-desk-header">
                <div className="flex items-center gap-3">
                    <div className="pharmacy-avatar-badge">
                        <Pill size={28} className="text-amber-400" />
                    </div>
                    <div>
                        <div className="doctor-title-row">
                            <span className="badge-room amber">Central Hospital Pharmacy</span>
                            <span className="badge-status-live">Zero-Login Terminal</span>
                        </div>
                        <h2 className="doctor-name-heading">Hospital Pharmacy Dispensing & Queue Reduction Desk</h2>
                        <p className="doctor-sub-info">
                            Operating for: <strong className="text-amber-300">{activeHospObj?.name}</strong> • Zero-Queue Dispensing
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button 
                        type="button" 
                        onClick={() => loadPharmacyQueue(false)}
                        className="btn-refresh-orders"
                    >
                        <RefreshCw size={15} />
                        <span>Refresh Queue</span>
                    </button>
                </div>
            </div>

            {/* Zero-Login Multi-Hospital Isolation Bar */}
            <div className="hospital-filter-bar">
                <span className="hospital-filter-label">
                    <Building2 size={14} className="text-amber-400" />
                    <span>Hospital Pharmacy Unit:</span>
                </span>
                {HOSPITALS.map((hosp) => (
                    <button
                        key={hosp.id}
                        type="button"
                        onClick={() => handleHospitalChange(hosp.id)}
                        className={`hospital-selector-chip ${selectedHospitalId === hosp.id ? "active" : ""}`}
                    >
                        <span>{hosp.name}</span>
                        <span className="text-[10px] text-slate-400">({hosp.location})</span>
                    </button>
                ))}
            </div>

            {feedback && (
                <div className={`status-feedback-banner ${feedback.type}`}>
                    <CheckCircle2 size={18} />
                    <span>{feedback.text}</span>
                    <button type="button" onClick={() => setFeedback(null)} className="ml-auto opacity-75">×</button>
                </div>
            )}

            {/* Main Pharmacy Grid */}
            <div className="pharmacy-grid">
                {/* Left: Incoming Online Prescriptions Queue */}
                <div className="pharmacy-queue-column">
                    <div className="queue-list-header">
                        <h3 className="queue-column-title">Incoming E-Prescriptions</h3>
                        <span className="badge-queue-count">{queue.length} Active</span>
                    </div>

                    <div className="queue-cards-stream">
                        {queue.length === 0 ? (
                            <div className="empty-orders-note">
                                <Pill size={32} className="text-slate-600 mb-2" />
                                <p>All prescribed medications have been prepared and dispensed!</p>
                            </div>
                        ) : (
                            queue.map((rx) => {
                                const isSelected = selectedRx && (selectedRx._id === rx._id || selectedRx.id === rx.id);
                                const isReady = rx.status === "READY_FOR_PICKUP";
                                const isPreparing = rx.status === "PREPARING";

                                return (
                                    <div 
                                        key={rx._id || rx.id}
                                        onClick={() => handleSelectRx(rx)}
                                        className={`pharmacy-rx-card ${isSelected ? "selected" : ""} ${isReady ? "ready-glow" : ""}`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="token-tag-bold">{rx.tokenNumber}</div>
                                            <span className={`status-tag-micro status-${rx.status}`}>
                                                {rx.status.replace(/_/g, " ")}
                                            </span>
                                        </div>

                                        <h4 className="patient-name-micro">{rx.patientName}</h4>
                                        <p className="patient-meta-micro">
                                            MRN: {rx.medicalRecordNumber} • {rx.department}
                                        </p>
                                        <p className="text-xs text-amber-400 mt-1">
                                            Doctor: <strong>{rx.doctorName}</strong>
                                        </p>

                                        <div className="rx-meds-summary-tag">
                                            {rx.medicines?.length || 0} Prescribed Tablets
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right: Medication Packing & Ready Notification Workspace */}
                <div className="pharmacy-workspace-column">
                    {selectedRx ? (
                        <div className="pharmacy-pack-card">
                            {/* Patient Header */}
                            <div className="pharmacy-patient-banner">
                                <div>
                                    <span className="active-patient-badge amber">PRESCRIPTION PACKAGING WORKSPACE</span>
                                    <h3 className="active-patient-name">
                                        {selectedRx.patientName} (Token: {selectedRx.tokenNumber})
                                    </h3>
                                    <p className="active-patient-details">
                                        MRN: <strong>{selectedRx.medicalRecordNumber}</strong> • 
                                        Doctor: <strong>{selectedRx.doctorName}</strong> • 
                                        Blood Group: {selectedRx.bloodGroup || "O+"}
                                    </p>
                                </div>

                                <div className="rx-status-box">
                                    <span className="text-xs uppercase text-slate-400">Current Phase</span>
                                    <strong className="text-amber-400">{selectedRx.status.replace(/_/g, " ")}</strong>
                                </div>
                            </div>

                            <div className="clinical-indication-box amber-border">
                                <strong>Physician Diagnosis:</strong> "{selectedRx.diagnosisSummary}"
                            </div>

                            {/* Tablets Checklist */}
                            <div className="meds-checklist-section">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="section-label">Tablets & Medications Packing Checklist</h4>
                                    <span className="text-xs text-slate-400">
                                        Check off each tablet as pulled from inventory
                                    </span>
                                </div>

                                <div className="meds-checklist-table">
                                    {selectedRx.medicines?.map((m, idx) => {
                                        const isPacked = preparedChecklist[m.medicineName];
                                        return (
                                            <div 
                                                key={idx} 
                                                onClick={() => togglePrepared(m.medicineName)}
                                                className={`med-pack-row ${isPacked ? "packed" : ""}`}
                                            >
                                                <div className="checkbox-frame">
                                                    {isPacked ? <Check size={16} className="text-emerald-400" /> : <span className="w-4 h-4 border border-slate-500 rounded" />}
                                                </div>

                                                <div className="flex-1">
                                                    <strong className="med-name-bold">{m.medicineName}</strong>
                                                    <span className="med-dosage-tag">{m.dosageSchedule}</span>
                                                    <p className="med-instructions-text">{m.instructions}</p>
                                                </div>

                                                <div className="text-right">
                                                    <span className="duration-pill">{m.durationDays}</span>
                                                    <div className="text-xs text-slate-400 mt-1">Qty: {m.quantity || 10}</div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Pickup Counter Allocation & Ready Dispatch */}
                            <div className="counter-dispatch-section">
                                <h4 className="section-label">Express Counter Allocation & Notification Dispatch</h4>
                                
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="form-group flex-1">
                                        <label>Dispensing Counter</label>
                                        <select 
                                            value={selectedCounter} 
                                            onChange={(e) => setSelectedCounter(e.target.value)}
                                            className="select-counter-input"
                                        >
                                            <option>Counter 1 - Fast Track Consultation</option>
                                            <option>Counter 2 - Express Dispense</option>
                                            <option>Counter 3 - Central Pharmacy Wing B</option>
                                            <option>Counter 4 - Senior Citizen & Priority</option>
                                        </select>
                                    </div>

                                    <div className="form-group flex-1">
                                        <label>Queue Reduction Protocol</label>
                                        <div className="queue-status-indicator">
                                            <Sparkles size={16} className="text-cyan-400" />
                                            <span>Pre-packaging saves ~18 mins patient wait time</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="pharmacy-actions-row">
                                    {selectedRx.status === "SENT_TO_PHARMACY" && (
                                        <button 
                                            type="button" 
                                            onClick={handleStartPreparing}
                                            className="btn-pharmacy-prepare"
                                        >
                                            <PackageCheck size={16} />
                                            <span>Start Packaging Tablets</span>
                                        </button>
                                    )}

                                    {/* CRITICAL PROJECT END POINT BUTTON */}
                                    <button 
                                        type="button" 
                                        onClick={handleSendReadyNotification}
                                        className="btn-pharmacy-ready-endpoint"
                                    >
                                        <Bell size={18} className="bell-ring-anim" />
                                        <span>Notify Patient: Tablets Ready for Pickup (Project End Point)</span>
                                    </button>

                                    {selectedRx.status === "READY_FOR_PICKUP" && (
                                        <button 
                                            type="button" 
                                            onClick={handleMarkDispensed}
                                            className="btn-pharmacy-dispensed"
                                        >
                                            <CheckCircle2 size={16} />
                                            <span>Confirm Handover & Complete Cycle</span>
                                        </button>
                                    )}
                                </div>

                                {selectedRx.status === "READY_FOR_PICKUP" && (
                                    <div className="endpoint-success-badge">
                                        <CheckCircle2 size={22} className="text-emerald-400" />
                                        <div>
                                            <strong>PROJECT END POINT COMPLETED:</strong>
                                            <p>
                                                Patient {selectedRx.patientName} was notified to collect their prepared tablets at <strong>{selectedCounter}</strong> for Token #{selectedRx.tokenNumber}.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-workspace-card">
                            <Pill size={48} className="text-slate-600 mb-3" />
                            <h4>Select an E-Prescription from the Queue</h4>
                            <p>Pick any incoming doctor prescription to review tablets, package medications, and notify the patient.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PharmacyDesk;
