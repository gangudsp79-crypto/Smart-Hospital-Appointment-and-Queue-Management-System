const mongoose = require("mongoose");
let connectionPromise;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (connectionPromise) {
        return connectionPromise;
    }

    connectionPromise = mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart_hospital", {
        serverSelectionTimeoutMS: 5000,
    }).then((conn) => {
        console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
        return conn;
    }).catch((error) => {
        connectionPromise = null;
        console.error(`[Database Error] Connection failed: ${error.message}`);
        if (process.env.NODE_ENV === "production") {
            throw error;
        }
        console.log("[Database Warning] Continuing without a database in development.");
        return null;
    });

    return connectionPromise;
};

mongoose.connection.on("disconnected", () => {
    console.warn("[Database] MongoDB connection disconnected.");
});

module.exports = connectDB;
