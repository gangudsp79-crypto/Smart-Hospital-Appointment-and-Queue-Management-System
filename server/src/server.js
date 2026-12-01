const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const connectDB = require("./config/db");
const app = require("./app");
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
    } catch (error) {
        console.error(`[Startup Error] Unable to connect to the database: ${error.message}`);
        process.exit(1);
    }

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`[Server] Listening on 0.0.0.0:${PORT}`);
        console.log(`[Server] Health check: http://localhost:${PORT}/health`);
    });
};

startServer();

module.exports = app;
