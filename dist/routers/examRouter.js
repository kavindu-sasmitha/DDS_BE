"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const examController_1 = require("../controllers/examController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.protect);
router.get("/papers", examController_1.getExamPapers);
router.get("/papers/:id", examController_1.getSinglePaper);
router.post("/create", authMiddleware_1.restrictToAdmin, examController_1.createExamPaper); // Add Paper
router.put("/papers/:id", authMiddleware_1.restrictToAdmin, examController_1.updateExamPaper); // Update Paper
router.delete("/papers/:id", authMiddleware_1.restrictToAdmin, examController_1.deleteExamPaper); // Delete Paper
router.post("/submit", examController_1.submitExam);
router.get("/my-results", examController_1.getMyExamResults);
exports.default = router;
