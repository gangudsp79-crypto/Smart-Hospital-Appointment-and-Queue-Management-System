import React from "react";
import useAuth from "../hooks/useAuth";
import LoginPage from "../pages/LoginPage";
import DoctorLoginPage from "../pages/DoctorLoginPage";
import PatientDashboard from "../dashboards/patient/PatientDashboard";
import RoleSwitcherBar from "../components/RoleSwitcherBar";
import DoctorOpdDesk from "../components/doctor/DoctorOpdDesk";
import LabTechnicianDesk from "../components/lab/LabTechnicianDesk";
import PharmacyDesk from "../components/pharmacy/PharmacyDesk";
import WorkflowVisualizer from "../components/WorkflowVisualizer";

export const AppRoutes = () => {
    const { 
        isAuthenticated, 
        isDoctorAuthenticated, 
        activeRole, 
        setActiveRole 
    } = useAuth();

    return (
        <div className="app-content-root flex flex-col min-h-screen">
            {/* Top Multi-Role Switcher for Instant Testing & Isolated Portal Navigation */}
            <RoleSwitcherBar 
                activeRole={activeRole} 
                onSelectRole={(role) => setActiveRole(role)} 
            />

            {/* Main Role Content View with Dedicated Portals */}
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-4">
                {activeRole === "patient" && (
                    isAuthenticated ? (
                        <PatientDashboard />
                    ) : (
                        <LoginPage onSwitchToDoctor={() => setActiveRole("doctor")} />
                    )
                )}

                {activeRole === "doctor" && (
                    isDoctorAuthenticated ? (
                        <DoctorOpdDesk />
                    ) : (
                        <DoctorLoginPage onSwitchToPatient={() => setActiveRole("patient")} />
                    )
                )}

                {activeRole === "lab" && <LabTechnicianDesk />}
                {activeRole === "pharmacy" && <PharmacyDesk />}
                {activeRole === "flow" && <WorkflowVisualizer />}
            </main>
        </div>
    );
};

export default AppRoutes;


