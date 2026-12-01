import React, { useState, useEffect } from "react";
import { 
    FileText, 
    Stethoscope, 
    FlaskConical, 
    Pill, 
    Printer, 
    CheckCircle2, 
    Clock, 
    Calendar, 
    ShieldCheck, 
    Building2, 
    Activity, 
    Sparkles, 
    QrCode 
} from "lucide-react";
import clinicalService from "../services/clinicalService";

export const MedicalRecordsView = ({ patient }) => {
    const [records, setRecords] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("all"); // 'all', 'consultations', 'labs', 'prescriptions'

    const fetchRecords = async () => {
        setIsLoading(true);
        try {
            const res = await clinicalService.getPatientMedicalRecords();
            if (res.records) {
                setRecords(res.records);
            }
        } catch (err) {
            console.warn("Could not fetch patient medical records:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    const handlePrint = () => {
        window.print();
    };

    const consultations = records?.consultations || [];
    const labOrders = records?.labOrders || [];
    const prescriptions = records?.prescriptions || [];

    return (
        <div className="medical-records-container">
            {/* Header */}
            <div className="records-header-row">
                <div>
                    <span className="records-tag-badge">
                        <ShieldCheck size={14} />
                        Strictly Confidential • Patient-Isolated Records
                    </span>
                    <h3 className="records-main-title">My Clinical Health Records & E-Prescriptions</h3>
                    <p className="records-subtitle">
                        MRN: <strong>{patient?.medicalRecordNumber || "MRN-2026-784192"}</strong> • 
                        Patient: <strong>{patient?.name || "Patient"}</strong> • 
                        Blood Group: <strong>{patient?.bloodGroup || "O+"}</strong>
                    </p>
                </div>

                <button 
                    type="button" 
                    onClick={handlePrint}
                    className="btn-print-records"
                >
                    <Printer size={16} />
                    <span>Print Health Summary</span>
                </button>
            </div>

            {/* Filter Pills */}
            <div className="records-filter-pills">
                <button 
                    type="button" 
                    onClick={() => setActiveSection("all")}
                    className={`records-pill-btn ${activeSection === "all" ? "active" : ""}`}
                >
                    <FileText size={15} />
                    <span>All Records ({consultations.length + labOrders.length + prescriptions.length})</span>
                </button>
                <button 
                    type="button" 
                    onClick={() => setActiveSection("consultations")}
                    className={`records-pill-btn ${activeSection === "consultations" ? "active" : ""}`}
                >
                    <Stethoscope size={15} />
                    <span>Doctor Consultations ({consultations.length})</span>
                </button>
                <button 
                    type="button" 
                    onClick={() => setActiveSection("labs")}
                    className={`records-pill-btn ${activeSection === "labs" ? "active" : ""}`}
                >
                    <FlaskConical size={15} />
                    <span>Diagnostic Lab Reports ({labOrders.length})</span>
                </button>
                <button 
                    type="button" 
                    onClick={() => setActiveSection("prescriptions")}
                    className={`records-pill-btn ${activeSection === "prescriptions" ? "active" : ""}`}
                >
                    <Pill size={15} />
                    <span>Pharmacy Receipts & Tablets ({prescriptions.length})</span>
                </button>
            </div>

            {/* Content Sections */}
            <div className="records-content-stream">
                {/* 1. Doctor Consultation Reports */}
                {(activeSection === "all" || activeSection === "consultations") && (
                    <div className="records-block">
                        <h4 className="block-title flex items-center gap-2">
                            <Stethoscope size={18} className="text-emerald-400" />
                            <span>Physician Consultation & Examination Reports</span>
                        </h4>

                        {consultations.length === 0 ? (
                            <p className="text-slate-400 text-sm">No consultation reports recorded yet.</p>
                        ) : (
                            <div className="records-cards-grid">
                                {consultations.map((c, idx) => (
                                    <div key={idx} className="record-doc-card">
                                        <div className="record-card-top">
                                            <div>
                                                <span className="token-micro-badge">Token {c.tokenNumber}</span>
                                                <h5 className="doc-name-record">{c.doctorName}</h5>
                                                <p className="dept-record">{c.department} • {c.roomNumber}</p>
                                            </div>
                                            <span className={`status-tag-micro status-${c.status}`}>{c.status}</span>
                                        </div>

                                        <div className="record-symptom-box">
                                            <strong>Patient Symptoms:</strong> "{c.symptoms}"
                                        </div>

                                        {c.consultationReport && c.consultationReport.diagnosis ? (
                                            <div className="diagnosis-highlight-box">
                                                <div className="diagnosis-title">
                                                    <strong>Diagnosis:</strong> {c.consultationReport.diagnosis}
                                                </div>
                                                <p className="clinical-notes-para">
                                                    {c.consultationReport.clinicalNotes}
                                                </p>
                                                {c.consultationReport.vitalSigns && (
                                                    <div className="vitals-chips-row">
                                                        <span>BP: <strong>{c.consultationReport.vitalSigns.bp}</strong></span>
                                                        <span>Pulse: <strong>{c.consultationReport.vitalSigns.pulse}</strong></span>
                                                        <span>Temp: <strong>{c.consultationReport.vitalSigns.temp}</strong></span>
                                                        <span>SpO2: <strong>{c.consultationReport.vitalSigns.spo2}</strong></span>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-amber-400 italic mt-2">
                                                Consultation in progress or pending doctor examination notes.
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* 2. Diagnostic Lab Reports */}
                {(activeSection === "all" || activeSection === "labs") && (
                    <div className="records-block">
                        <h4 className="block-title flex items-center gap-2">
                            <FlaskConical size={18} className="text-purple-400" />
                            <span>Diagnostic Laboratory Test Reports</span>
                        </h4>

                        {labOrders.length === 0 ? (
                            <p className="text-slate-400 text-sm">No laboratory tests requested.</p>
                        ) : (
                            <div className="records-cards-grid">
                                {labOrders.map((lab, idx) => (
                                    <div key={idx} className="record-lab-card">
                                        <div className="record-card-top">
                                            <div>
                                                <span className="lab-micro-badge">{lab.labDepartment}</span>
                                                <h5 className="doc-name-record">Order #{lab._id?.slice(-6) || idx + 1} • Token {lab.tokenNumber}</h5>
                                                <p className="dept-record">Physician: Dr. {lab.doctorName}</p>
                                            </div>
                                            <span className={`status-tag-micro status-${lab.status}`}>{lab.status}</span>
                                        </div>

                                        <div className="lab-tests-table-wrapper">
                                            <table className="lab-report-table">
                                                <thead>
                                                    <tr>
                                                        <th>Test Parameter</th>
                                                        <th>Observed Finding</th>
                                                        <th>Normal Reference</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {lab.tests?.map((t, tIdx) => (
                                                        <tr key={tIdx}>
                                                            <td>
                                                                <strong>{t.testName}</strong>
                                                                <span className="block text-xs text-slate-400">{t.sampleType}</span>
                                                            </td>
                                                            <td className={t.isAbnormal ? "text-rose-400 font-bold" : "text-emerald-300"}>
                                                                {t.resultValue}
                                                            </td>
                                                            <td className="text-xs text-slate-400">{t.referenceRange}</td>
                                                            <td>
                                                                <span className="badge-test-done">Verified</span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        {lab.technicianRemarks && (
                                            <div className="tech-remarks-quote">
                                                <strong>Laboratory Remarks:</strong> "{lab.technicianRemarks}"
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* 3. Official Digital E-Prescriptions & Medicine Receipts */}
                {(activeSection === "all" || activeSection === "prescriptions") && (
                    <div className="records-block">
                        <h4 className="block-title flex items-center gap-2">
                            <Pill size={18} className="text-amber-400" />
                            <span>Digital E-Prescriptions & Pharmacy Medicine Receipts</span>
                        </h4>

                        {prescriptions.length === 0 ? (
                            <p className="text-slate-400 text-sm">No electronic prescriptions generated yet.</p>
                        ) : (
                            <div className="prescriptions-receipts-stack">
                                {prescriptions.map((rx, idx) => (
                                    <div key={idx} className="official-prescription-receipt">
                                        {/* Receipt Top Header */}
                                        <div className="receipt-header">
                                            <div className="receipt-hospital-info">
                                                <div className="flex items-center gap-2">
                                                    <Building2 size={20} className="text-cyan-400" />
                                                    <h4 className="receipt-hospital-name">ApexCare Super-Specialty Hospital</h4>
                                                </div>
                                                <p className="receipt-hospital-sub">
                                                    Official Digital OPD E-Prescription Pass • NABH & HIPAA Certified
                                                </p>
                                            </div>

                                            <div className="receipt-meta-right">
                                                <span className="rx-number-badge">RX: {rx.digitalRxNumber || `RX-2026-${idx + 1}`}</span>
                                                <div className="rx-date-stamp">
                                                    {new Date(rx.prescribedAt || rx.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Patient & Doctor Banner */}
                                        <div className="receipt-patient-doctor-bar">
                                            <div>
                                                <span className="receipt-field-label">Patient Name</span>
                                                <strong>{rx.patientName} (Age: {rx.patientAge}, {rx.patientGender})</strong>
                                                <span className="block text-xs text-slate-400">MRN: {rx.medicalRecordNumber} • Token #{rx.tokenNumber}</span>
                                            </div>
                                            <div>
                                                <span className="receipt-field-label">Prescribing Physician</span>
                                                <strong>{rx.doctorName}</strong>
                                                <span className="block text-xs text-slate-400">{rx.department} • Room {rx.roomNumber}</span>
                                            </div>
                                            <div>
                                                <span className="receipt-field-label">Dispensing Status</span>
                                                <strong className={rx.status === "READY_FOR_PICKUP" ? "text-emerald-400 font-bold" : "text-amber-400"}>
                                                    {rx.status === "READY_FOR_PICKUP" ? "✅ READY FOR PICKUP" : rx.status.replace(/_/g, " ")}
                                                </strong>
                                                <span className="block text-xs text-cyan-300">{rx.pharmacyCounter}</span>
                                            </div>
                                        </div>

                                        {/* Diagnosis */}
                                        <div className="receipt-diagnosis-line">
                                            <span className="text-xs uppercase tracking-wider text-slate-400">Clinical Diagnosis:</span>
                                            <strong className="text-emerald-300 ml-2">{rx.diagnosisSummary}</strong>
                                        </div>

                                        {/* Prescribed Tablets Table */}
                                        <div className="receipt-table-wrapper">
                                            <table className="receipt-medicines-table">
                                                <thead>
                                                    <tr>
                                                        <th>#</th>
                                                        <th>Medicine / Tablet Name</th>
                                                        <th>Dosage Schedule</th>
                                                        <th>Duration</th>
                                                        <th>Dietary / Intake Instructions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {rx.medicines?.map((med, mIdx) => (
                                                        <tr key={mIdx}>
                                                            <td>{mIdx + 1}</td>
                                                            <td>
                                                                <strong className="text-white">{med.medicineName}</strong>
                                                                {med.strength && <span className="block text-xs text-slate-400">{med.strength}</span>}
                                                            </td>
                                                            <td>
                                                                <span className="dosage-badge-table">{med.dosageSchedule}</span>
                                                            </td>
                                                            <td>{med.durationDays}</td>
                                                            <td className="text-xs text-slate-300">{med.instructions}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        {/* Receipt Footer */}
                                        <div className="receipt-footer-row">
                                            <div className="receipt-notice">
                                                <Sparkles size={14} className="text-cyan-400 inline mr-1" />
                                                <span>Tablets are pre-packaged digitally at the pharmacy to eliminate standing queues.</span>
                                            </div>

                                            <div className="receipt-sign-box">
                                                <div className="digital-signature-line">
                                                    Digitally Signed: <strong>{rx.doctorName}</strong>
                                                </div>
                                                <span className="text-xs text-slate-400">Verified Electronic Prescription</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MedicalRecordsView;
