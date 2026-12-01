const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("./config/db");
const authRoutes = require("./modules/auth/auth.routes");
const patientRoutes = require("./modules/patients/patient.routes");
const hospitalRoutes = require("./modules/hospitals/hospital.routes");
const doctorRoutes = require("./modules/doctors/doctor.routes");
const appointmentRoutes = require("./modules/appointments/appointment.routes");
const labRoutes = require("./modules/labs/lab.routes");
const pharmacyRoutes = require("./modules/pharmacy/pharmacy.routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// CORS Middleware Configuration
const allowedOrigins = [
    process.env.CLIENT_URL || "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000"
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps, curl, postman)
        if (!origin || allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === "development") {
            callback(null, true);
        } else {
            callback(new Error("CORS policy violation"));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Body Parser Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request Logging in Dev
if (process.env.NODE_ENV !== "production") {
    app.use((req, res, next) => {
        console.log(`[HTTP ${req.method}] ${req.url}`);
        next();
    });
}

// Health Check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ONLINE",
        service: "Smart Hospital & Queue Management API",
        version: "2.4.0",
        timestamp: new Date().toISOString()
    });
});

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/labs", labRoutes);
app.use("/api/pharmacy", pharmacyRoutes);

// Catch 404 for undefined routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint '${req.originalUrl}' not found on Smart Hospital server`
    });
});

// Centralized Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
    } catch (error) {
        console.error(`[Startup Error] Unable to connect to the database: ${error.message}`);
        process.exit(1);
    }

    app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🏥 SMART HOSPITAL & QUEUE MANAGEMENT API SERVER`);
    console.log(`🚀 Server running on: http://localhost:${PORT}`);
    console.log(`🩺 Health check:      http://localhost:${PORT}/api/health`);
    console.log(`🔐 Auth endpoint:     http://localhost:${PORT}/api/auth/google`);
    console.log(`=======================================================`);
    });
};

startServer();

module.exports = app;
