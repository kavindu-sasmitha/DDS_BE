"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSingleStudentForAdmin = exports.getMe = exports.refreshTokens = exports.googleCheck = exports.loginUser = exports.googleCallback = exports.registerStudent = void 0;
const authService_1 = require("../services/authService");
const userModel_1 = require("../models/userModel");
const studentModel_1 = require("../models/studentModel");
const google_auth_library_1 = require("google-auth-library");
const client = new google_auth_library_1.OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const registerStudent = async (req, res) => {
    try {
        const studentData = {
            ...req.body,
            role: "STUDENT",
        };
        const result = await authService_1.authService.registerStudentService(studentData);
        res.status(201).json({
            message: "Registration successful..!",
            ...result,
        });
    }
    catch (err) {
        console.error(err);
        if (err.message === "User already exists") {
            return res.status(400).json({ message: err.message });
        }
        res
            .status(500)
            .json({ message: "Failed to register student", error: err.message });
    }
};
exports.registerStudent = registerStudent;
const googleCallback = async (req, res) => {
    try {
        const { code } = req.query;
        if (!code) {
            return res.status(400).json({ message: "Authorization code missing" });
        }
        const { tokens } = await client.getToken(code);
        client.setCredentials(tokens);
        // ✅ FIXED: ඔයාගේ අලුත්ම Frontend URL එකට Token එකත් එක්ක රීඩිරෙක්ට් කරනවා
        res.redirect(`https://dds-fe.vercel.app/auth/google/callback?token=${tokens.access_token}`);
    }
    catch (err) {
        console.error("Callback error:", err);
        res.status(500).json({ message: "Callback failed" });
    }
};
exports.googleCallback = googleCallback;
const loginUser = async (req, res) => {
    try {
        const result = await authService_1.authService.loginUserService(req.body);
        res.status(200).json({
            message: "Login successful..!",
            ...result,
        });
    }
    catch (err) {
        console.error(err);
        if (err.message === "Invalid email or password") {
            return res.status(401).json({ message: err.message });
        }
        res.status(500).json({ message: "Failed to login", error: err.message });
    }
};
exports.loginUser = loginUser;
const googleCheck = async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ message: "Google token is required!" });
        }
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
            return res.status(400).json({ message: "Invalid Google token payload!" });
        }
        const email = payload.email;
        const name = payload.name || "";
        const user = await userModel_1.User.findOne({ email });
        if (user) {
            const tokenData = await authService_1.authService.loginGoogleUserService(user);
            return res.status(200).json({
                status: "SUCCESS",
                message: "Login successful via Google..!",
                ...tokenData
            });
        }
        else {
            return res.status(200).json({
                status: "NOT_FOUND",
                message: "User not registered in database",
                email: email,
                name: name,
            });
        }
    }
    catch (err) {
        console.error("Google Check Error:", err);
        res.status(500).json({ message: "Google authentication failed", error: err.message });
    }
};
exports.googleCheck = googleCheck;
const refreshTokens = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        const result = await authService_1.authService.refreshAccessTokenService(refreshToken);
        res.status(200).json(result);
    }
    catch (err) {
        res.status(401).json({ message: err.message });
    }
};
exports.refreshTokens = refreshTokens;
const getMe = async (req, res) => {
    try {
        if (!req.user) {
            return res
                .status(401)
                .json({ message: "Unauthorized account session reference" });
        }
        const user = await userModel_1.User.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User profile record absent" });
        }
        res.status(200).json({ user });
    }
    catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Failed to fetch profile details", error: err.message });
    }
};
exports.getMe = getMe;
const getSingleStudentForAdmin = async (req, res) => {
    const queryParam = req.params.query;
    const query = Array.isArray(queryParam) ? queryParam[0] : queryParam;
    if (!query) {
        return res.status(400).json({ message: "Missing search query parameter" });
    }
    try {
        let studentDetails = null;
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(query);
        if (isObjectId) {
            studentDetails = await studentModel_1.Student.findById(query).populate("userId", "-password");
        }
        if (!studentDetails) {
            studentDetails = await studentModel_1.Student.findOne({ nicNumber: query }).populate("userId", "-password");
        }
        if (!studentDetails) {
            const user = await userModel_1.User.findOne({ phoneNumber: query });
            if (user) {
                studentDetails = await studentModel_1.Student.findOne({ userId: user._id }).populate("userId", "-password");
            }
        }
        if (!studentDetails) {
            return res
                .status(404)
                .json({
                message: "No student found with the provided ID, NIC, or Phone Number",
            });
        }
        res.status(200).json({
            message: "Student profile retrieved successfully..!",
            data: studentDetails,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Failed to fetch student details",
            error: err.message,
        });
    }
};
exports.getSingleStudentForAdmin = getSingleStudentForAdmin;
