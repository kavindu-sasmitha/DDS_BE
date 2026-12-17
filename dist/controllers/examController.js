"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyExamResults = exports.submitExam = exports.deleteExamPaper = exports.updateExamPaper = exports.getSinglePaper = exports.getExamPapers = exports.createExamPaper = void 0;
const examService_1 = require("../services/examService");
// 1. Create Paper
const createExamPaper = async (req, res) => {
    try {
        const paper = await examService_1.examService.createPaper(req.body);
        res
            .status(201)
            .json({ message: "Exam Paper created successfully..!", data: paper });
    }
    catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Failed to create paper", error: err.message });
    }
};
exports.createExamPaper = createExamPaper;
// 2. Read All Papers (With Pagination)
const getExamPapers = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    try {
        const papers = await examService_1.examService.getPapers(skip, limit);
        const totalDataCount = await examService_1.examService.countPapers();
        res.status(200).json({
            message: "Exam papers retrieved successfully",
            data: papers,
            totalPage: Math.ceil(totalDataCount / limit),
            totalDataCount,
            page,
        });
    }
    catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Failed to fetch exam papers", error: err.message });
    }
};
exports.getExamPapers = getExamPapers;
const getIdParam = (id) => {
    if (!id)
        return undefined;
    return Array.isArray(id) ? id[0] : id;
};
// 3. Read Single Paper
const getSinglePaper = async (req, res) => {
    try {
        const paperId = getIdParam(req.params.id);
        if (!paperId) {
            return res.status(400).json({ message: "Invalid paper id" });
        }
        const paper = await examService_1.examService.getPaperByIdForStudent(paperId);
        if (!paper) {
            return res.status(404).json({ message: "Exam paper not found" });
        }
        res
            .status(200)
            .json({ message: "Exam paper retrieved successfully", data: paper });
    }
    catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Failed to fetch exam paper", error: err.message });
    }
};
exports.getSinglePaper = getSinglePaper;
// 4. Update Paper
const updateExamPaper = async (req, res) => {
    try {
        const paperId = getIdParam(req.params.id);
        if (!paperId) {
            return res.status(400).json({ message: "Invalid paper id" });
        }
        const updatedPaper = await examService_1.examService.updatePaper(paperId, req.body);
        if (!updatedPaper) {
            return res
                .status(404)
                .json({ message: "Exam paper not found to update" });
        }
        res.status(200).json({
            message: "Exam paper updated successfully..!",
            data: updatedPaper,
        });
    }
    catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Failed to update exam paper", error: err.message });
    }
};
exports.updateExamPaper = updateExamPaper;
// 5. Delete Paper
const deleteExamPaper = async (req, res) => {
    try {
        const paperId = getIdParam(req.params.id);
        if (!paperId) {
            return res.status(400).json({ message: "Invalid paper id" });
        }
        const deletedPaper = await examService_1.examService.deletePaper(paperId);
        if (!deletedPaper) {
            return res
                .status(404)
                .json({ message: "Exam paper not found to delete" });
        }
        res.status(200).json({ message: "Exam paper deleted successfully..!" });
    }
    catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Failed to delete exam paper", error: err.message });
    }
};
exports.deleteExamPaper = deleteExamPaper;
// 6. Submit Exam Paper Logic
const submitExam = async (req, res) => {
    const { examPaperId, answers } = req.body;
    // 💡 CHANGE: Fallback to alternative user ID properties if sub is undefined
    const studentId = req.user.sub || req.user._id || req.user.id;
    if (!studentId) {
        return res
            .status(401)
            .json({
            message: "Unauthorized! Student ID could not be resolved from token.",
        });
    }
    try {
        const paper = await examService_1.examService.getPaperByIdForAdmin(examPaperId);
        if (!paper) {
            return res.status(404).json({ message: "Paper details not found" });
        }
        let scoreCount = 0;
        paper.questions.forEach((q, idx) => {
            // Handles both frontend Array approach smoothly
            if (answers[idx] === q.correctOptionIndex) {
                scoreCount++;
            }
        });
        const scorePercentage = Math.round((scoreCount / paper.questions.length) * 100);
        const passed = scorePercentage >= 50;
        const result = await examService_1.examService.createResult({
            studentId,
            examPaperId,
            score: scorePercentage,
            passed,
            answers, // Expected: Array of numbers [0, 2, 1]
        });
        res.status(200).json({
            message: "Exam evaluated successfully..!",
            score: scorePercentage,
            passed,
            data: result,
        });
    }
    catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Failed to evaluate exam", error: err.message });
    }
};
exports.submitExam = submitExam;
// 7. Get My History
const getMyExamResults = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const studentId = req.user.sub || req.user._id || req.user.id;
    if (!studentId) {
        return res.status(401).json({ message: "Unauthorized" });
    }
    try {
        const results = await examService_1.examService.getStudentResults(studentId, skip, limit);
        const totalDataCount = await examService_1.examService.countStudentResults(studentId);
        res.status(200).json({
            message: "Student marks history data",
            data: results,
            totalPage: Math.ceil(totalDataCount / limit),
            totalDataCount,
            page,
        });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Failed to fetch student performance history",
            error: err.message,
        });
    }
};
exports.getMyExamResults = getMyExamResults;
