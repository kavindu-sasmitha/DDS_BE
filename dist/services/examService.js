"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.examService = void 0;
const mongoose_1 = require("mongoose");
const examPaper_1 = require("../models/examPaper");
const examResult_1 = require("../models/examResult");
exports.examService = {
    // Create a new paper
    createPaper: async (body) => {
        return await examPaper_1.ExamPaper.create(body);
    },
    // Get papers with pagination (Students don't see answers)
    getPapers: async (skip, limit) => {
        return await examPaper_1.ExamPaper.find()
            .select("-questions.correctOptionIndex")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    },
    // Admin function to view full details including answers
    getPaperByIdForAdmin: async (id) => {
        return await examPaper_1.ExamPaper.findById(id);
    },
    // Get single paper with options (Students don't see answers)
    getPaperByIdForStudent: async (id) => {
        return await examPaper_1.ExamPaper.findById(id).select("-questions.correctOptionIndex");
    },
    // Update paper details or questions
    updatePaper: async (id, body) => {
        return await examPaper_1.ExamPaper.findByIdAndUpdate(id, body, { new: true, runValidators: true });
    },
    // Delete paper from system
    deletePaper: async (id) => {
        return await examPaper_1.ExamPaper.findByIdAndDelete(id);
    },
    // Count total papers
    countPapers: async () => {
        return await examPaper_1.ExamPaper.countDocuments();
    },
    // Save student submitted result marks
    createResult: async (resultData) => {
        return await examResult_1.ExamResult.create(resultData);
    },
    //get students
    getStudentResults: async (studentId, skip, limit) => {
        return await examResult_1.ExamResult.find({
            studentId: new mongoose_1.Types.ObjectId(studentId)
        })
            .populate("examPaperId", "title durationMinutes")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
    },
    // Count student total results
    countStudentResults: async (studentId) => {
        return await examResult_1.ExamResult.countDocuments({
            studentId: new mongoose_1.Types.ObjectId(studentId)
        });
    }
};
