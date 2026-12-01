import React, { useState } from "react";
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
    HeartHandshake
} from "lucide-react";
import doctorService from "../services/doctorService";
import useAuth from "../hooks/useAuth";
import DoctorConsultationShowcase from "../components/DoctorConsultationShowcase";
import TrustBadges from "../components/TrustBadges";

export const DoctorLoginPage = ({ onSwitchToPatient }) => {
    const { loginDoctor, setActiveRole } = useAuth();

    const [hospitals] = useState([
        { id: "hosp_apollo_mysuru", name: "Apollo BGS Hospital, Mysuru", city: "Kuvempunagar" },
        { id: "hosp_narayana_mysuru", name: "Narayana Multispeciality Hospital, Mysuru", city: "Devanur" },
        { id: "hosp_manipal_mysuru", name: "Manipal Hospital, Mysuru", city: "Bannimantapa" }
    ]);
    const [selectedHospitalId, setSelectedHospitalId] = useState("hosp_apollo_mysuru");
    const [mobileNumber, setMobileNumber] = useState("9845011003"); // Dr. Rajesh Gowda (Apollo)
    const [otp, setOtp] = useState("123456");
    const [step, setStep] = useState("MOBILE"); // 'MOBILE' | 'OTP'
    const [demoOtpHint, setDemoOtpHint] = useState("");
    const [verifiedDoctor, setVerifiedDoctor] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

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
        setOtp("123456");
    };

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
                setOtp(res.demoOtp || "123456");
                setVerifiedDoctor(res.doctor);
                setSuccessMessage(res.message);
            }
        } catch (err) {
            setErrorMessage(err.message || "Doctor verification failed. Please check hospital and phone number.");
        } finally {
            setIsLoading(false);
        }
    };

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
                loginDoctor(res.doctor, res.token);
            }
        } catch (err) {
            setErrorMessage(err.message || "Invalid OTP code. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="login-page-wrapper">
            <div className="login-page-grid">
                {/* Left Side: Hospital Consultation Showcase */}
                <section className="login-hero-section">
                    <DoctorConsultationShowcase />
                </section>

                {/* Right Side: Doctor OPD Desk Authentication Card */}
                <section className="login-card-section">
                    <div className="patient-login-glass-card doctor-login-panel">
                        {/* Top Indicator */}
                        <div className="card-top-indicator">
                            <div className="medical-emblem-badge bg-emerald-500/20 border-emerald-500/40 text-emerald-400">
                                <Stethoscope size={22} className="emblem-stethoscope text-emerald-400" />
                                <span className="emblem-pulse-ring border-emerald-400/40" />
                            </div>
                            <div className="emblem-text">
                                <span className="card-badge-kicker text-emerald-400">Attending Specialist Core</span>
                                <h2 className="card-title text-white">Doctor OPD Desk Login</h2>
                            </div>
                        </div>

                        {/* Portal Switch Tabs */}
                        <div className="portal-tabs-nav mb-4">
                            <button 
                                className="portal-tab"
                                onClick={onSwitchToPatient || (() => setActiveRole("patient"))}
                                type="button"
                            >
                                <HeartHandshake size={16} />
                                <span>Patient OPD Sign-In</span>
                            </button>
                            <button 
                                className="portal-tab active border-b-2 border-emerald-400 text-emerald-300 font-bold"
                                type="button"
                            >
                                <Stethoscope size={16} />
                                <span>Doctor Portal (Mobile & OTP)</span>
                            </button>
                        </div>

                        {/* Error Banner */}
                        {errorMessage && (
                            <div className="auth-alert-box error mb-3" role="alert">
                                <AlertCircle size={18} className="alert-icon" />
                                <div className="alert-content">
                                    <strong>Doctor Verification Error:</strong>
                                    <p>{errorMessage}</p>
                                </div>
                                <button className="alert-dismiss" onClick={() => setErrorMessage("")}>×</button>
                            </div>
                        )}

                        {/* Success Banner */}
                        {successMessage && (
                            <div className="auth-alert-box info mb-3">
                                <CheckCircle2 size={18} className="alert-icon text-emerald-400" />
                                <div className="alert-content text-emerald-300">
                                    <p>{successMessage}</p>
                                </div>
                            </div>
                        )}

                        {step === "MOBILE" ? (
                            <form onSubmit={handleSendOtp} className="space-y-4">
                                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                                    Enter your registered hospital mobile number. Each specialist is verified against their designated hospital to maintain non-overlapping OPD room queues.
                                </p>

                                {/* Hospital Selection */}
                                <div className="form-group mb-3">
                                    <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                                        <Building2 size={14} className="text-cyan-400" />
                                        <span>Designated Hospital</span>
                                    </label>
                                    <select 
                                        value={selectedHospitalId} 
                                        onChange={(e) => setSelectedHospitalId(e.target.value)}
                                        className="w-full px-3 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-100 text-sm focus:border-emerald-400 focus:outline-none"
                                    >
                                        {hospitals.map(h => (
                                            <option key={h.id} value={h.id} className="bg-slate-900 text-white">
                                                {h.name} ({h.city})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Mobile Number Input */}
                                <div className="form-group mb-4">
                                    <label className="text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1.5">
                                        <Phone size={14} className="text-emerald-400" />
                                        <span>Doctor Registered Mobile Number</span>
                                    </label>
                                    <div className="flex items-center rounded-xl bg-slate-900/90 border border-slate-700 overflow-hidden focus-within:border-emerald-400">
                                        <span className="px-3 py-2.5 text-xs font-bold text-slate-400 border-r border-slate-700 bg-slate-800/60">
                                            +91
                                        </span>
                                        <input 
                                            type="tel"
                                            maxLength={10}
                                            value={mobileNumber}
                                            onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ""))}
                                            placeholder="10-digit mobile number"
                                            className="w-full px-3 py-2.5 bg-transparent text-white text-sm focus:outline-none"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Send OTP CTA */}
                                <button 
                                    type="submit" 
                                    disabled={isLoading || mobileNumber.length < 10}
                                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 transition disabled:opacity-50"
                                >
                                    {isLoading ? (
                                        <>
                                            <RefreshCw size={16} className="animate-spin" />
                                            <span>Verifying Hospital Credentials...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Key size={16} />
                                            <span>Send Doctor OTP Code</span>
                                            <ArrowRight size={16} />
                                        </>
                                    )}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyOtp} className="space-y-4">
                                {/* Verified Doctor Preview Card */}
                                {verifiedDoctor && (
                                    <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300 flex-shrink-0">
                                            <UserCheck size={20} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-white text-sm">{verifiedDoctor.name}</div>
                                            <div className="text-xs text-slate-300">
                                                {verifiedDoctor.degrees} • {verifiedDoctor.department}
                                            </div>
                                            <div className="text-[11px] text-emerald-300 font-medium">
                                                {verifiedDoctor.hospitalName} • {verifiedDoctor.roomNumber}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* OTP Input */}
                                <div className="form-group">
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <Key size={14} className="text-amber-400" />
                                            <span>Enter 6-Digit OTP</span>
                                        </label>
                                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/50 text-emerald-300">
                                            Demo OTP: {demoOtpHint || "123456"}
                                        </span>
                                    </div>
                                    <input 
                                        type="text"
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                        placeholder="123456"
                                        className="w-full text-center tracking-widest font-mono text-lg font-bold px-3 py-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/60 text-white focus:outline-none"
                                        autoFocus
                                        required
                                    />
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2">
                                    <button 
                                        type="button" 
                                        onClick={() => setStep("MOBILE")}
                                        className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 transition"
                                    >
                                        Change Number
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={isLoading || otp.length < 6}
                                        className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/40 transition disabled:opacity-50"
                                    >
                                        {isLoading ? (
                                            <>
                                                <RefreshCw size={16} className="animate-spin" />
                                                <span>Verifying...</span>
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 size={16} />
                                                <span>Verify OTP & Open Doctor Desk</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Quick Testing Presets */}
                        <div className="mt-5 pt-4 border-t border-slate-800">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 mb-2">
                                <Sparkles size={14} />
                                <span>Quick Roster Presets (Click to autofill doctor login)</span>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                                {QUICK_TEST_DOCTORS.map((d, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleSelectQuickDoctor(d)}
                                        className={`p-2 rounded-lg text-left transition border text-[11px] ${
                                            mobileNumber === d.phone 
                                                ? "bg-emerald-950/80 border-emerald-500/70 text-emerald-200" 
                                                : "bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600"
                                        }`}
                                    >
                                        <div className="font-bold text-white truncate">{d.name}</div>
                                        <div className="text-[10px] text-slate-400 truncate">{d.hospitalName}</div>
                                        <div className="text-[10px] text-cyan-400 mt-0.5 font-mono">{d.phone}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Footer Trust */}
                        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-center gap-2 text-xs text-slate-400">
                            <ShieldCheck size={14} className="text-emerald-400" />
                            <span>HIPAA & NABH Certified Attending Specialist Authentication</span>
                        </div>
                    </div>

                    <TrustBadges />
                </section>
            </div>
        </main>
    );
};

export default DoctorLoginPage;
