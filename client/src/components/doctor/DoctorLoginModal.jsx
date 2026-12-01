import React, { useState, useEffect } from "react";
import { 
    Stethoscope, 
    Building2, 
    Phone, 
    Key, 
    CheckCircle2, 
    AlertCircle, 
    ArrowRight, 
    Sparkles, 
    ShieldCheck, 
    RefreshCw,
    UserCheck,
    Clock
} from "lucide-react";
import doctorService from "../../services/doctorService";
import hospitalService from "../../services/hospitalService";

export const DoctorLoginModal = ({ onLoginSuccess, onClose }) => {
    const [hospitals, setHospitals] = useState([
        { id: "hosp_apollo_mysuru", name: "Apollo BGS Hospital, Mysuru", city: "Kuvempunagar" },
        { id: "hosp_narayana_mysuru", name: "Narayana Multispeciality Hospital, Mysuru", city: "Devanur" },
        { id: "hosp_manipal_mysuru", name: "Manipal Hospital, Mysuru", city: "Bannimantapa" }
    ]);
    const [selectedHospitalId, setSelectedHospitalId] = useState("hosp_apollo_mysuru");
    const [mobileNumber, setMobileNumber] = useState("9845011003"); // Default: Dr. Rajesh Gowda (Apollo)
    const [otp, setOtp] = useState("");
    const [step, setStep] = useState("MOBILE"); // 'MOBILE' | 'OTP'
    const [demoOtpHint, setDemoOtpHint] = useState("");
    const [verifiedDoctor, setVerifiedDoctor] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Quick Roster presets for testing each hospital
    const QUICK_TEST_DOCTORS = [
        {
            hospitalId: "hosp_apollo_mysuru",
            hospitalName: "Apollo BGS Hospital",
            name: "Dr. Rajesh Gowda",
            dept: "General Medicine (Floor 3)",
            phone: "9845011003",
            timings: "10:00 AM - 04:00 PM"
        },
        {
            hospitalId: "hosp_apollo_mysuru",
            hospitalName: "Apollo BGS Hospital",
            name: "Dr. Anitha Ramesh",
            dept: "OBG (Floor 1)",
            phone: "9845011001",
            timings: "10:00 AM - 04:00 PM"
        },
        {
            hospitalId: "hosp_narayana_mysuru",
            hospitalName: "Narayana Hospital",
            name: "Dr. Suresh Nanjappa",
            dept: "General Medicine (Floor 3)",
            phone: "9845022003",
            timings: "10:00 AM - 04:00 PM"
        },
        {
            hospitalId: "hosp_narayana_mysuru",
            hospitalName: "Narayana Hospital",
            name: "Dr. Deepa Shashidhar",
            dept: "OBG (Floor 1)",
            phone: "9845022001",
            timings: "10:00 AM - 04:00 PM"
        },
        {
            hospitalId: "hosp_manipal_mysuru",
            hospitalName: "Manipal Hospital",
            name: "Dr. Jagadish Urs",
            dept: "General Medicine (Floor 3)",
            phone: "9845033003",
            timings: "10:00 AM - 04:00 PM"
        },
        {
            hospitalId: "hosp_manipal_mysuru",
            hospitalName: "Manipal Hospital",
            name: "Dr. Sunitha Venugopal",
            dept: "OBG (Floor 1)",
            phone: "9845033001",
            timings: "10:00 AM - 04:00 PM"
        }
    ];

    const handleSelectQuickDoctor = (doc) => {
        setSelectedHospitalId(doc.hospitalId);
        setMobileNumber(doc.phone);
        setErrorMessage("");
        setSuccessMessage("");
        setStep("MOBILE");
        setOtp("");
    };

    // Step 1: Send OTP & Verify Hospital Affiliation
    const handleSendOtp = async (e) => {
        if (e) e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");
        setIsLoading(true);

        try {
            const res = await doctorService.sendDoctorOtp({
                hospitalId: selectedHospitalId,
                mobileNumber
            });

            if (res.success) {
                setStep("OTP");
                setDemoOtpHint(res.demoOtp || "123456");
                setOtp(res.demoOtp || "123456"); // Pre-fill for instantaneous evaluation
                setVerifiedDoctor(res.doctor);
                setSuccessMessage(res.message);
            }
        } catch (err) {
            setErrorMessage(err.message || "Doctor verification failed. Please check your credentials.");
        } finally {
            setIsLoading(false);
        }
    };

    // Step 2: Verify OTP
    const handleVerifyOtp = async (e) => {
        if (e) e.preventDefault();
        if (!otp.trim()) {
            setErrorMessage("Please enter the 6-digit OTP.");
            return;
        }

        setErrorMessage("");
        setIsLoading(true);

        try {
            const res = await doctorService.verifyDoctorOtp({
                hospitalId: selectedHospitalId,
                mobileNumber,
                otp: otp.trim()
            });

            if (res.success && res.doctor) {
                // Store doctor session in localStorage
                localStorage.setItem("smart_hospital_doctor_token", res.token);
                localStorage.setItem("smart_hospital_doctor_profile", JSON.stringify(res.doctor));

                if (onLoginSuccess) {
                    onLoginSuccess(res.doctor, res.token);
                }
            }
        } catch (err) {
            setErrorMessage(err.message || "Invalid OTP verification code.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="doctor-login-overlay">
            <div className="doctor-login-card">
                {/* Header */}
                <div className="doctor-login-header">
                    <div className="flex items-center gap-3">
                        <div className="doctor-emblem-badge">
                            <Stethoscope size={24} className="text-emerald-400" />
                        </div>
                        <div>
                            <span className="text-xs uppercase tracking-wider text-emerald-400 font-bold">
                                Mysuru Smart Healthcare Network
                            </span>
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <span>Doctor OPD Desk Authentication</span>
                            </h3>
                        </div>
                    </div>
                    {onClose && (
                        <button type="button" onClick={onClose} className="close-btn-modal">
                            ×
                        </button>
                    )}
                </div>

                <div className="doctor-login-body">
                    {/* Error Banner */}
                    {errorMessage && (
                        <div className="doctor-auth-alert error">
                            <AlertCircle size={18} className="alert-icon flex-shrink-0" />
                            <div className="text-xs">
                                <strong>Verification Failed:</strong>
                                <p>{errorMessage}</p>
                            </div>
                        </div>
                    )}

                    {/* Success Banner */}
                    {successMessage && (
                        <div className="doctor-auth-alert success">
                            <CheckCircle2 size={18} className="alert-icon flex-shrink-0" />
                            <div className="text-xs">
                                <strong>Verified Affiliation:</strong>
                                <p>{successMessage}</p>
                            </div>
                        </div>
                    )}

                    {step === "MOBILE" ? (
                        <form onSubmit={handleSendOtp} className="space-y-4">
                            {/* Hospital Selection */}
                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Building2 size={15} className="text-cyan-400" />
                                    <span>Designated Hospital</span>
                                </label>
                                <select 
                                    value={selectedHospitalId} 
                                    onChange={(e) => setSelectedHospitalId(e.target.value)}
                                    className="doctor-input select"
                                >
                                    {hospitals.map(h => (
                                        <option key={h.id} value={h.id}>
                                            {h.name} ({h.city})
                                        </option>
                                    ))}
                                </select>
                                <span className="helper-text-micro">
                                    Doctor login is verified against hospital database. Mismatched hospital requests are strictly rejected.
                                </span>
                            </div>

                            {/* Mobile Number Input */}
                            <div className="form-group">
                                <label className="form-label flex items-center gap-2">
                                    <Phone size={15} className="text-emerald-400" />
                                    <span>Registered Mobile Number</span>
                                </label>
                                <div className="phone-input-wrapper">
                                    <span className="phone-prefix">+91</span>
                                    <input 
                                        type="tel"
                                        maxLength={10}
                                        value={mobileNumber}
                                        onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                                        placeholder="Enter 10-digit mobile number"
                                        className="doctor-input phone-field"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button 
                                type="submit" 
                                disabled={isLoading || mobileNumber.length < 10}
                                className="btn-doctor-auth-cta"
                            >
                                {isLoading ? (
                                    <>
                                        <RefreshCw size={16} className="animate-spin" />
                                        <span>Verifying Affiliation with Hospital...</span>
                                    </>
                                ) : (
                                    <>
                                        <Key size={16} />
                                        <span>Send Verification OTP</span>
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            {/* Verified Doctor Preview Card */}
                            {verifiedDoctor && (
                                <div className="verified-doctor-chip">
                                    <UserCheck size={20} className="text-emerald-400 flex-shrink-0" />
                                    <div>
                                        <div className="font-bold text-white text-sm">{verifiedDoctor.name}</div>
                                        <div className="text-xs text-slate-300">
                                            {verifiedDoctor.degrees} • {verifiedDoctor.department}
                                        </div>
                                        <div className="text-xs text-cyan-300 font-medium mt-1">
                                            {verifiedDoctor.hospitalName} • {verifiedDoctor.roomNumber}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* OTP Input */}
                            <div className="form-group">
                                <div className="flex items-center justify-between mb-1">
                                    <label className="form-label flex items-center gap-2">
                                        <Key size={15} className="text-amber-400" />
                                        <span>6-Digit Verification Code</span>
                                    </label>
                                    {demoOtpHint && (
                                        <span className="badge-demo-otp">
                                            Auto-Generated OTP: <strong>{demoOtpHint}</strong>
                                        </span>
                                    )}
                                </div>
                                <input 
                                    type="text"
                                    maxLength={6}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                    placeholder="Enter 6-digit OTP"
                                    className="doctor-input otp-field"
                                    autoFocus
                                    required
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                <button 
                                    type="button" 
                                    onClick={() => setStep("MOBILE")}
                                    className="btn-back-change-number"
                                >
                                    Change Number
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={isLoading || otp.length < 6}
                                    className="btn-doctor-auth-cta flex-1"
                                >
                                    {isLoading ? (
                                        <>
                                            <RefreshCw size={16} className="animate-spin" />
                                            <span>Verifying Code...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={16} />
                                            <span>Verify OTP & Enter OPD Desk</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Quick Roster Selector for Testing */}
                    <div className="quick-roster-section">
                        <div className="quick-roster-title">
                            <Sparkles size={13} className="text-amber-400" />
                            <span>Quick Roster Testing Chips (Click to autofill)</span>
                        </div>
                        <div className="quick-roster-chips-grid">
                            {QUICK_TEST_DOCTORS.map((d, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => handleSelectQuickDoctor(d)}
                                    className={`roster-chip-btn ${mobileNumber === d.phone ? "active" : ""}`}
                                >
                                    <div className="chip-doctor-name">{d.name}</div>
                                    <div className="chip-doctor-meta">{d.hospitalName}</div>
                                    <div className="chip-doctor-phone">+91 {d.phone} • {d.dept}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Trust footer */}
                    <div className="doctor-login-footer">
                        <ShieldCheck size={14} className="text-emerald-400" />
                        <span>Encrypted Doctor Session • Zero Cross-Hospital Data Leakage</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorLoginModal;
