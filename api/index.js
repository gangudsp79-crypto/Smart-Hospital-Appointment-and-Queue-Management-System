const app = require("../server/src/app");
const connectDB = require("../server/src/config/db");

module.exports = async function handler(req, res) {
    await connectDB();

    const route = req.query.__route;
    if (typeof route !== "string") {
        return res.status(400).json({ success: false, message: "Invalid API route." });
    }

    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(req.query)) {
        if (key === "__route") continue;
        for (const item of Array.isArray(value) ? value : [value]) {
            query.append(key, item);
        }
    }

    const queryString = query.toString();
    req.url = `/api/${route}${queryString ? `?${queryString}` : ""}`;
    return app(req, res);
};
