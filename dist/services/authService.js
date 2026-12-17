"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userModel_1 = require("../models/userModel");
const studentModel_1 = require("../models/studentModel");
const token_1 = require("../util/token");
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
exports.authService = {
    /**
     * Registers a new user account alongside a tracking student reference object.
     */
    registerStudentService: async (studentData) => {
        // 1. Destructure address from incoming studentData object
        const { name, email, password, phoneNumber, nicNumber, address } = studentData;
        // Validation: Enforce absolute email uniqueness
        const userExists = await userModel_1.User.findOne({ email });
        if (userExists) {
            throw new Error("User already exists");
        }
        // Validation: Enforce absolute NIC uniqueness before creating any records
        const nicExists = await studentModel_1.Student.findOne({ nicNumber });
        if (nicExists) {
            throw new Error("A student with this NIC number already exists");
        }
        // Secure credentials processing
        const salt = await bcryptjs_1.default.genSalt(10);
        const hashedPassword = await bcryptjs_1.default.hash(password, salt);
        // Persist core user authentication entity
        const user = await userModel_1.User.create({
            name,
            email,
            password: hashedPassword,
            phoneNumber, // Cleaned: Using the actual phoneNumber from frontend directly
            roles: [userModel_1.UserRole.STUDENT], // Keeping default role assignment clean
        });
        // Automatically provision driving school profile records linked to user identity
        const student = await studentModel_1.Student.create({
            userId: user._id,
            nicNumber, // Cleaned: Saving true unique NIC number
            address, // New Field: Persisting the student's residential address
        });
        return {
            accessToken: (0, token_1.signAccessToken)(user),
            refreshToken: (0, token_1.signRefreshToken)(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                approved: user.approved,
                roles: user.roles,
            },
            student,
        };
    },
    /**
     * Evaluates system records to authenticate credentials.
     */
    loginUserService: async (loginData) => {
        const { email, password } = loginData;
        const user = await userModel_1.User.findOne({ email });
        // Validate identity record existence and hash equality
        if (user && (await bcryptjs_1.default.compare(password, user.password))) {
            return {
                accessToken: (0, token_1.signAccessToken)(user),
                refreshToken: (0, token_1.signRefreshToken)(user),
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    roles: user.roles,
                    approved: user.approved,
                },
            };
        }
        else {
            throw new Error("Invalid email or password");
        }
    },
    /**
     * 🆕 Generates authentic token vectors specifically for verified Google Sign-ins.
     * මේකෙන් Google හරහා සාර්ථකව ආපු User කෙනෙකුට Password Check කිරීමකින් තොරව JWT ලබා දේ.
     */
    loginGoogleUserService: async (userEntity) => {
        return {
            accessToken: (0, token_1.signAccessToken)(userEntity),
            refreshToken: (0, token_1.signRefreshToken)(userEntity),
            user: {
                id: userEntity._id,
                name: userEntity.name,
                email: userEntity.email,
                roles: userEntity.roles,
                approved: userEntity.approved,
            },
        };
    },
    /**
     * Reissues access tokens via validation of an authentic refresh token.
     */
    refreshAccessTokenService: async (token) => {
        if (!token)
            throw new Error("Refresh Token required");
        try {
            const decoded = jsonwebtoken_1.default.verify(token, JWT_REFRESH_SECRET);
            const user = await userModel_1.User.findById(decoded.sub);
            if (!user)
                throw new Error("User associated with token not found");
            // Sign and return fresh access authorization matrix
            const newAccessToken = (0, token_1.signAccessToken)(user);
            return { accessToken: newAccessToken };
        }
        catch (err) {
            throw new Error("Invalid or expired refresh token");
        }
    },
};
