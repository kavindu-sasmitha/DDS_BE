"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const authRouter_1 = __importDefault(require("./routers/authRouter"));
const examRouter_1 = __importDefault(require("./routers/examRouter"));
const adminRouter_1 = __importDefault(require("./routers/adminRouter"));
const aiRouter_1 = __importDefault(require("./routers/aiRouter"));
const videoRouter_1 = __importDefault(require("./routers/videoRouter"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const DB_URL = process.env.DB_URL;
app.use((0, cors_1.default)({
    origin: "*",
    credentials: true
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// ===== Serverless-safe MongoDB connection caching =====
let cachedConnection = null;
const connectDB = async () => {
    if (cachedConnection && mongoose_1.default.connection.readyState === 1) {
        return cachedConnection;
    }
    try {
        cachedConnection = await mongoose_1.default.connect(DB_URL, {
            serverSelectionTimeoutMS: 30000,
            socketTimeoutMS: 45000,
        });
        console.log("Connected to MongoDB successfully!");
        return cachedConnection;
    }
    catch (error) {
        console.error("MongoDB Connection Error:", error);
        cachedConnection = null;
        throw error;
    }
};
// Ensure DB is connected before handling any request
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    }
    catch (error) {
        res.status(503).json({
            message: "Database connection failed. Please try again."
        });
    }
});
// Health check
app.get("/", (req, res) => {
    res.json({ message: "DINIRU Driving School API is running" });
});
app.use("/api/v1/auth", authRouter_1.default);
app.use("/api/v1/exams", examRouter_1.default);
app.use("/api/v1/admin", adminRouter_1.default);
app.use("/api/v1/ai", aiRouter_1.default);
app.use("/api/v1/videos", videoRouter_1.default);
// ===== Local development only =====
if (process.env.NODE_ENV !== "production") {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`DINIRU Driving School Backend running on port ${PORT}`);
        });
    });
}
exports.default = app;
