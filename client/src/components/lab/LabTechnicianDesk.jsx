import React, { useState, useEffect } from "react";
import { 
    FlaskConical, 
    CheckCircle2, 
    Clock, 
    Send, 
    AlertTriangle, 
    FileText, 
    RefreshCw, 
    Activity, 
    User, 
    Check, 
    Sparkles,
    Building2,
    ShieldCheck
} from "lucide-react";
import clinicalService from "../../services/clinicalService";
import audioAlert from "../../utils/audioAlert";

export const LabTechnicianDesk = () => {
    // Zero-Login Hospital Isolation
    const HOSPITALS = [
        { id: "hosp_apollo_mysuru", name: "Apollo BGS Hospital", location: "Kuvempunagar" },
        { id: "hosp_narayana_mysuru", name: "Narayana Multispeciality", location: "Devanur" },
        { id: "hosp_manipal_mysuru", name: "Manipal Hospital", location: "Bannimantapa" }
    ];
    const [selectedHospitalId, setSelectedHospitalId] = useState("hosp_apollo_mysuru");

    const [orders, setOrders] = useState([]);
    const [selectedDept, setSelectedDept] = useState("All");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [technicianRemarks, setTechnicianRemarks] = useState("");
    const [technicianName, setTechnicianName] = useState("Technician Alex Vance, ASCP");
    const [testResults, setTestResults] = useState({});
    const [feedback, setFeedback] = useState(null);

    const loadOrders = async (quiet = false) => {
        if (!quiet) setIsLoading(true);
        try {
            const res = await clinicalService.getPendingLabOrders(selectedDept, selectedHospitalId);
            if (res.data) {
                setOrders(res.data);
                if (res.data.length > 0 && !selectedOrder) {
                    setSelectedOrder(res.data[0]);
                    initTestResults(res.data[0]);
                } else if (selectedOrder) {
                    const match = res.data.find(o => (o._id || o.id) === (selectedOrder._id || selectedOrder.id));
                    if (match) setSelectedOrder(match);
                }
            }
        } catch (err) {
            console.warn("Could not load lab orders:", err);
        } finally {
            if (!quiet) setIsLoading(false);
        }
    };

    const initTestResults = (order) => {
        const initial = {};
        if (order && order.tests) {
            order.tests.forEach(t => {
                initial[t.testName] = {
                    resultValue: t.resultValue === "Awaiting Lab Analysis" ? "Normal adult limits" : t.resultValue,
                    referenceRange: t.referenceRange || "Normal",
                    isAbnormal: false
                };
            });
        }
        setTestResults(initial);
        setTechnicianRemarks(order?.technicianRemarks || "Specimen processed via automated hematology/chemistry analyzer. Calibrated controls verified. Results transmitted to physician.");
    };

    useEffect(() => {
        loadOrders();
        // 3-second live polling telemetry
        const interval = setInterval(() => {
            loadOrders(true);
        }, 3000);
        return () => clearInterval(interval);
    }, [selectedDept, selectedHospitalId]);

    const handleHospitalChange = (hospId) => {
        setSelectedHospitalId(hospId);
        setSelectedOrder(null);
        setOrders([]);
    };

    const handleSelectOrder = (order) => {
        setSelectedOrder(order);
        initTestResults(order);
    };

    const updateTestResult = (testName, field, value) => {
        setTestResults(prev => ({
            ...prev,
            [testName]: {
                ...prev[testName],
                [field]: value
            }
        }));
    };

    // Auto-fill standard baseline
    const handleAutofillNormal = () => {
        if (!selectedOrder) return;
        const auto = {};
        selectedOrder.tests.forEach(t => {
            let val = "Within normal physiological range";
            if (t.testName.includes("CBC")) val = "Hb: 14.1 g/dL, WBC: 7,400 /mcL, Platelets: 280,000 /mcL (Normal)";
            if (t.testName.includes("CRP")) val = "1.4 mg/L (Normal Inflammatory Index)";
            if (t.testName.includes("Glucose")) val = "92 mg/dL (Normal Fasting Glucose)";
            if (t.testName.includes("Chest X-Ray")) val = "Clear bilateral lung fields. Normal cardiothoracic ratio.";
            if (t.testName.includes("ECG")) val = "Normal sinus rhythm at 72 BPM. No ischemic ST changes.";
            auto[t.testName] = {
                resultValue: val,
                referenceRange: t.referenceRange || "Standard Reference",
                isAbnormal: false
            };
        });
        setTestResults(auto);
        setTechnicianRemarks("Automated diagnostic profiling complete. All control standards in equilibrium. Approved for release to consulting physician.");
    };

    // Submit and return to doctor online
    const handleSubmitResults = async () => {
        if (!selectedOrder) return;

        try {
            const formattedResults = Object.keys(testResults).map(testName => ({
                testName,
                resultValue: testResults[testName].resultValue,
                referenceRange: testResults[testName].referenceRange,
                isAbnormal: testResults[testName].isAbnormal
            }));

            await clinicalService.submitLabResults(selectedOrder._id || selectedOrder.id, {
                technicianRemarks,
                technicianName,
                testResults: formattedResults
            });

            audioAlert.playTenMinuteChime();
            setFeedback({
                type: "success",
                text: `✅ Diagnostic report approved and returned online to Dr. ${selectedOrder.doctorName}! Consultation record updated.`
            });
            await loadOrders();
        } catch (err) {
            setFeedback({ type: "error", text: err.message || "Failed to submit lab report" });
        }
    };

    const activeHospObj = HOSPITALS.find(h => h.id === selectedHospitalId);

    return (
        <div className="lab-desk-container">
            {/* Lab Header */}
            <div className="lab-desk-header">
                <div className="flex items-center gap-3">
                    <div className="lab-avatar-badge">
                        <FlaskConical size={28} className="text-purple-400" />
                    </div>
                    <div>
                        <div className="doctor-title-row">
                            <span className="badge-room purple">Central Diagnostic Laboratory</span>
                            <span className="badge-status-live">Zero-Login Terminal</span>
                        </div>
                        <h2 className="doctor-name-heading">Diagnostic Pathology & Imaging Desk</h2>
                        <p className="doctor-sub-info">
                            Operating for: <strong className="text-purple-300">{activeHospObj?.name}</strong> • Direct Telemetry Link with OPD
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button 
                        type="button" 
                        onClick={() => loadOrders(false)}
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
                    <Building2 size={14} className="text-purple-400" />
                    <span>Hospital Diagnostic Unit:</span>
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

            {/* Department Filter Tabs */}
            <div className="lab-filter-tabs">
                {[
                    "All",
                    "Hematology & Pathology",
                    "Biochemistry & Metabolic",
                    "Radiology & Imaging",
                    "Cardiology & Diagnostics"
                ].map(dept => (
                    <button 
                        key={dept}
                        type="button"
                        onClick={() => setSelectedDept(dept)}
                        className={`lab-dept-tab ${selectedDept === dept ? "active" : ""}`}
                    >
                        {dept}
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

            {/* Main Lab Grid */}
            <div className="lab-grid">
                {/* Left: Requisition Orders Queue */}
                <div className="lab-queue-column">
                    <div className="queue-list-header">
                        <h3 className="queue-column-title">Incoming Lab Requisitions</h3>
                        <span className="badge-queue-count">{orders.length} Orders</span>
                    </div>

                    <div className="queue-cards-stream">
                        {orders.length === 0 ? (
                            <div className="empty-orders-note">
                                <FlaskConical size={32} className="text-slate-600 mb-2" />
                                <p>No pending laboratory requisitions in this department.</p>
                            </div>
                        ) : (
                            orders.map((ord) => {
                                const isSelected = selectedOrder && (selectedOrder._id === ord._id || selectedOrder.id === ord.id);
                                const isStat = ord.urgency === "STAT_URGENT";
                                const isDone = ord.status === "COMPLETED";

                                return (
                                    <div 
                                        key={ord._id || ord.id}
                                        onClick={() => handleSelectOrder(ord)}
                                        className={`lab-order-card ${isSelected ? "selected" : ""} ${isStat ? "stat-urgent" : ""}`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="token-tag-bold">{ord.tokenNumber}</div>
                                            <span className={`status-tag-micro ${isDone ? "status-COMPLETED" : "status-LAB_ORDERED"}`}>
                                                {ord.status}
                                            </span>
                                        </div>

                                        <h4 className="patient-name-micro">{ord.patientName}</h4>
                                        <p className="patient-meta-micro">
                                            MRN: {ord.medicalRecordNumber} • {ord.labDepartment}
                                        </p>
                                        <p className="text-xs text-sky-400 mt-1">
                                            Doctor: <strong>{ord.doctorName}</strong>
                                        </p>

                                        <div className="tests-tags-row mt-2">
                                            {ord.tests?.map((t, idx) => (
                                                <span key={idx} className="test-chip-micro">
                                                    {t.testName}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right: Diagnostic Analysis Workspace */}
                <div className="lab-workspace-column">
                    {selectedOrder ? (
                        <div className="lab-analysis-card">
                            <div className="lab-patient-banner">
                                <div>
                                    <span className="active-patient-badge purple">SPECIMEN ANALYSIS WORKSPACE</span>
                                    <h3 className="active-patient-name">
                                        {selectedOrder.patientName} (Token: {selectedOrder.tokenNumber})
                                    </h3>
                                    <p className="active-patient-details">
                                        MRN: <strong>{selectedOrder.medicalRecordNumber}</strong> • 
                                        Requesting Doctor: <strong>{selectedOrder.doctorName}</strong> • 
                                        Dept: {selectedOrder.labDepartment}
                                    </p>
                                </div>

                                <button 
                                    type="button" 
                                    onClick={handleAutofillNormal}
                                    className="btn-autofill-baseline"
                                >
                                    <Sparkles size={15} />
                                    <span>Load Analyzer Baseline</span>
                                </button>
                            </div>

                            <div className="clinical-indication-box">
                                <strong>Physician Indication:</strong> "{selectedOrder.clinicalIndication || "Clinical evaluation requested"}"
                            </div>

                            {/* Tests Entry Table */}
                            <div className="tests-entry-section">
                                <h4 className="section-label">Diagnostic Test Findings & Quantitative Results</h4>
                                
                                <div className="tests-entry-list">
                                    {selectedOrder.tests?.map((t) => {
                                        const current = testResults[t.testName] || {};
                                        return (
                                            <div key={t.testName} className="test-entry-row-card">
                                                <div className="test-entry-top">
                                                    <div>
                                                        <strong className="test-name-bold">{t.testName}</strong>
                                                        <span className="test-sample-badge">{t.sampleType}</span>
                                                    </div>
                                                    <span className="ref-range-text">
                                                        Ref: {current.referenceRange || t.referenceRange}
                                                    </span>
                                                </div>

                                                <div className="test-entry-inputs">
                                                    <div className="flex-1">
                                                        <label className="text-xs text-slate-400">Observed Value / Radiologist Impression</label>
                                                        <input 
                                                            type="text" 
                                                            value={current.resultValue || ""} 
                                                            onChange={(e) => updateTestResult(t.testName, "resultValue", e.target.value)}
                                                            className="test-value-input"
                                                            placeholder="Enter numeric findings or visual impressions..."
                                                        />
                                                    </div>

                                                    <div className="w-32">
                                                        <label className="text-xs text-slate-400">Flag Result</label>
                                                        <label className="flex items-center gap-2 mt-2 cursor-pointer text-xs">
                                                            <input 
                                                                type="checkbox" 
                                                                checked={Boolean(current.isAbnormal)} 
                                                                onChange={(e) => updateTestResult(t.testName, "isAbnormal", e.target.checked)}
                                                            />
                                                            <span className={current.isAbnormal ? "text-rose-400 font-bold" : "text-slate-400"}>
                                                                Abnormal
                                                            </span>
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Technician Certification & Remarks */}
                            <div className="technician-remarks-section">
                                <h4 className="section-label">Laboratory Certification & Specialist Remarks</h4>
                                <div className="form-group mb-3">
                                    <label>Technician Remarks (Returned to Doctor)</label>
                                    <textarea 
                                        rows={2}
                                        value={technicianRemarks}
                                        onChange={(e) => setTechnicianRemarks(e.target.value)}
                                        className="textarea-clinical-notes"
                                        placeholder="Technician observation, calibration notes, or clinical flags..."
                                    />
                                </div>

                                <div className="flex items-center justify-between mt-4">
                                    <div className="flex items-center gap-2 text-xs text-slate-400">
                                        <CheckCircle2 size={16} className="text-emerald-400" />
                                        <span>Clicking transmit sends this report directly back to Dr. {selectedOrder.doctorName} online.</span>
                                    </div>

                                    <button 
                                        type="button" 
                                        onClick={handleSubmitResults}
                                        className="btn-transmit-back-cta"
                                    >
                                        <Send size={16} />
                                        <span>Approve & Transmit Report to Doctor</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-workspace-card">
                            <FlaskConical size={48} className="text-slate-600 mb-3" />
                            <h4>Select a Laboratory Requisition</h4>
                            <p>Pick any incoming doctor order from the left column to record diagnostic values.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LabTechnicianDesk;
