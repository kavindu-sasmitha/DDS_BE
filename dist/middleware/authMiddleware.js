"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.restrictToAdmin = exports.checkApproved = exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET;
//req token in header 
const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        try {
            token = req.headers.authorization.split(" ")[1];
            // Decodes payload structure matching standard generation profiles
            const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
            req.user = {
                id: decoded.sub,
                roles: decoded.roles,
                email: decoded.email,
                approved: decoded.approved,
            };
            return next();
        }
        catch (error) {
            console.error(error);
            return res.status(401).json({ message: "Not authorized, token validation failed" });
        }
    }
    if (!token) {
        return res.status(401).json({ message: "Not authorized, access token absent" });
    }
};
exports.protect = protect;
const checkApproved = (req, res, next) => {
    if (req.user && req.user.approved) {
        next();
    }
    else {
        res.status(403).json({
            message: "Access Denied. Driving school platform profile is awaiting administrative review.",
        });
    }
};
exports.checkApproved = checkApproved;
const restrictToAdmin = (req, res, next) => {
    if (req.user && req.user.roles && req.user.roles.includes("ADMIN")) {
        return next();
    }
    return res.status(403).json({
        message: "Access Denied. This administrative action is strictly restricted to driving school managers.",
    });
};
exports.restrictToAdmin = restrictToAdmin;
