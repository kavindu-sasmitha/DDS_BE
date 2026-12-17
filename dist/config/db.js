"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Fetching the connection string from your .env file
const DB_URL = process.env.DB_URL;
/**
 * Establishes a connection to the MongoDB Instance
 */
const connectDB = async () => {
    try {
        if (!DB_URL) {
            throw new Error("Database URL (DB_URL) is missing in the environment configurations (.env file)");
        }
        const conn = await mongoose_1.default.connect(DB_URL);
        console.log(`🍃 MongoDB Connected Successfully: ${conn.connection.host}`);
    }
    catch (error) {
        console.error(` Database Connection Error: ${error.message}`);
        // Exit process with failure code if connection fails
        process.exit(1);
    }
};
exports.connectDB = connectDB;
