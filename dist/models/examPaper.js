"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExamPaper = void 0;
const mongoose_1 = require("mongoose");
const examPaperSchema = new mongoose_1.Schema({
    title: { type: String, required: true },
    description: { type: String },
    durationMinutes: { type: Number, required: true, default: 45 },
    questions: [
        {
            questionText: { type: String, required: true },
            imageUrl: { type: String, required: false },
            options: { type: [String], required: true },
            correctOptionIndex: { type: Number, required: true }
        }
    ]
}, { timestamps: true });
exports.ExamPaper = (0, mongoose_1.model)("ExamPaper", examPaperSchema);
