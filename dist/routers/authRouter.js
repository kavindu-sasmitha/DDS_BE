"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const authController_1 = require("../controllers/authController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
// Public auth endpoints
router.post("/register", authController_1.registerStudent);
router.post("/login", authController_1.loginUser);
router.post("/refresh-token", authController_1.refreshTokens);
router.post("/google-check", authController_1.googleCheck);
router.get("/google/callback", authController_1.googleCallback); // <-- GET route එකක් විදිහට මෙතනට එකතු කළා
// Protected account profile lookup vector
router.get("/me", authMiddleware_1.protect, authController_1.getMe);
exports.default = router;
