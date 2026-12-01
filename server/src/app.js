const express = require("express");
const cors = require("cors");
const authRoutes = require("./modules/auth/auth.routes");
const patientRoutes = require("./modules/patients/patient.routes");
const hospitalRoutes = require("./modules/hospitals/hospital.routes");
const doctorRoutes = require("./modules/doctors/doctor.routes");
const appointmentRoutes = require("./modules/appointments/appointment.routes");
const labRoutes = require("./modules/labs/lab.routes");
const pharmacyRoutes = require("./modules/pharmacy/pharmacy.routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

const normalizeOrigin = (value) => (value ? value.trim().replace(/\/+$/, "") : "");

const clientOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

const vercelOrigins = [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL
]
    .filter(Boolean)
    .map((host) => normalizeOrigin(`https://${host}`));

const allowedOrigins = Array.from(new Set([
    ...clientOrigins,
    ...vercelOrigins,
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://localhost:3000"
].filter(Boolean)));

app.use(cors({
    origin: function (origin, callback) {
        const normalizedOrigin = normalizeOrigin(origin);
        if (!origin || allowedOrigins.includes(normalizedOrigin) || process.env.NODE_ENV === "development") {
            callback(null, true);
        } else {
            const corsError = new Error(`CORS policy violation: origin '${origin}' is not allowed`);
            corsError.statusCode = 403;
            callback(corsError);
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

if (process.env.NODE_ENV !== "production") {
    app.use((req, res, next) => {
        console.log(`[HTTP ${req.method}] ${req.url}`);
        next();
    });
}

app.get("/", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "Smart Hospital & Queue Management API"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        service: "Smart Hospital & Queue Management API",
        timestamp: new Date().toISOString()
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ONLINE",
        service: "Smart Hospital & Queue Management API",
        version: "2.4.0",
        timestamp: new Date().toISOString()
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/labs", labRoutes);
app.use("/api/pharmacy", pharmacyRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint '${req.originalUrl}' not found on Smart Hospital server`
    });
});

app.use(errorHandler);

module.exports = app;
