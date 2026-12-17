"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
// Secure entire route cluster down to authenticated administrative vectors exclusively
router.use(authMiddleware_1.protect);
router.use(authMiddleware_1.restrictToAdmin);
router.get("/students", adminController_1.getAllStudents);
router.get("/search-student", adminController_1.searchStudentFullDetails);
router.get("/training-eligible", adminController_1.getTrainingEligibleStudents); // 🆕 Added GET route for fetching active training trainees
router.post("/approve/:userId", adminController_1.approveStudent);
router.post("/register-student", adminController_1.registerStudentByAdmin);
router.post("/update-exam-date", adminController_1.updateExamDate);
router.post("/collect-payment", adminController_1.collectStudentPayment);
router.post("/set-course-fee", adminController_1.setCourseFee);
exports.default = router;
