"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExamResult = void 0;
const mongoose_1 = require("mongoose");
const examResultSchema = new mongoose_1.Schema({
    studentId: { type: mongoose_1.Schema.Types.ObjectId, ref: "Student", required: true },
    examPaperId: { type: mongoose_1.Schema.Types.ObjectId, ref: "ExamPaper", required: true },
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    answers: { type: [Number], required: true }
}, { timestamps: true });
exports.ExamResult = (0, mongoose_1.model)("ExamResult", examResultSchema);
