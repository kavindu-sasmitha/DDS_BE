"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Student = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const studentSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    studentId: { type: String, unique: true },
    nicNumber: { type: String, required: true, unique: true },
    address: { type: String, required: true },
    qrCodeUrl: { type: String, default: "" },
    paymentStatus: {
        type: String,
        enum: ["PENDING", "PARTIAL", "COMPLETED"],
        default: "PENDING",
    },
    paidInstallments: { type: Number, default: 0 },
    // 🆕 NEW: Configure Dynamic Course Billing Structure fields
    totalFee: { type: Number, default: 0 },
    remainingBalance: { type: Number, default: 0 },
    // 💡 UPDATE: Cleaned up hardcoded 5 installments to a clean, dynamic array template
    paymentHistory: {
        type: [
            {
                installmentNumber: { type: Number, required: true },
                amount: { type: Number, default: 0 },
                paidDate: { type: Date, default: null },
                status: {
                    type: String,
                    enum: ["PENDING", "COMPLETED"],
                    default: "PENDING",
                },
            },
        ],
        default: [], // 👈 Starts empty now, payments append dynamically
    },
    assignedInstructor: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    examDate: { type: Date, default: null },
    practicalStartDate: { type: Date, default: null },
}, { timestamps: true });
// ── 🆔 AUTO GENERATE STUDENT ID PRE-SAVE HOOK ──
studentSchema.pre("save", async function () {
    if (this.isNew) {
        try {
            const currentYearShort = new Date().getFullYear().toString().slice(-2);
            const prefix = `DDS${currentYearShort}`;
            const StudentModel = mongoose_1.default.model("Student");
            const lastStudent = await StudentModel.findOne({
                studentId: new RegExp(`^${prefix}`),
            })
                .sort({ studentId: -1 })
                .exec();
            let nextNumber = 1;
            if (lastStudent && lastStudent.studentId) {
                const currentSerialNumber = lastStudent.studentId.replace(prefix, "");
                const parsedNumber = parseInt(currentSerialNumber, 10);
                if (!isNaN(parsedNumber)) {
                    nextNumber = parsedNumber + 1;
                }
            }
            const paddedNumber = nextNumber.toString().padStart(4, "0");
            this.studentId = `${prefix}${paddedNumber}`;
        }
        catch (error) {
            console.error("Error inside student pre-save hook: ", error);
            throw error;
        }
    }
});
exports.Student = (0, mongoose_1.model)("Student", studentSchema);
