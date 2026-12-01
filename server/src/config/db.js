const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart_hospital", {
            serverSelectionTimeoutMS: 5000,
        });
        console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`[Database Error] Connection failed: ${error.message}`);
        if (process.env.NODE_ENV === "production") {
            throw error;
        }
        console.log("[Database Warning] Continuing without a database in development.");
    }
};

mongoose.connection.on("disconnected", () => {
    console.warn("[Database] MongoDB connection disconnected.");
});

module.exports = connectDB;
