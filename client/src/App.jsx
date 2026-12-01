import React from "react";
import HospitalBackground from "./components/HospitalBackground";
import Navbar from "./components/Navbar";
import AppRoutes from "./routes/AppRoutes";
import Footer from "./components/Footer";

function App() {
    return (
        <div className="hospital-app-shell">
            {/* Animated Dynamic Medical Background */}
            <HospitalBackground />

            {/* Hospital Navigation Header */}
            <Navbar />

            {/* Main Application Body (Patient Login / Patient Portal) */}
            <div className="hospital-main-layout">
                <AppRoutes />
            </div>

            {/* Official Hospital Footer */}
            <Footer />
        </div>
    );
}

export default App;
