"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = exports.UserRole = void 0;
const mongoose_1 = require("mongoose");
// Defines the main user roles in the driving school system
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "ADMIN";
    UserRole["INSTRUCTOR"] = "INSTRUCTOR";
    UserRole["STUDENT"] = "STUDENT";
})(UserRole || (exports.UserRole = UserRole = {}));
const userSchema = new mongoose_1.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    roles: {
        type: [String],
        enum: Object.values(UserRole),
        default: [UserRole.STUDENT]
    },
    approved: { type: Boolean, default: false } // Default is false, needs admin approval
}, { timestamps: true });
exports.User = (0, mongoose_1.model)("User", userSchema);
