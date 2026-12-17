"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentService = void 0;
const studentModel_1 = require("../models/studentModel");
const mongoose_1 = require("mongoose");
exports.studentService = {
    // 🆕 Configure total package fee allocation
    setTotalCourseFee: async (studentId, totalFee) => {
        const queryFilter = mongoose_1.Types.ObjectId.isValid(studentId)
            ? { _id: new mongoose_1.Types.ObjectId(studentId) }
            : { studentId: studentId };
        const student = await studentModel_1.Student.findOne(queryFilter);
        if (!student)
            return null;
        student.set("totalFee", totalFee);
        // Recalculate remaining dues dynamically
        const totalPaid = student.paymentHistory?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;
        student.set("remainingBalance", totalFee - totalPaid);
        if (student.get("remainingBalance") <= 0) {
            student.paymentStatus = "COMPLETED";
        }
        else if (totalPaid > 0) {
            student.paymentStatus = "PARTIAL";
        }
        else {
            student.paymentStatus = "PENDING";
        }
        return await student.save();
    },
    // 💡 UPDATE: Flexible incremental custom volume collection
    collectInstallments: async (studentId, amountPaid) => {
        const queryFilter = mongoose_1.Types.ObjectId.isValid(studentId)
            ? { _id: new mongoose_1.Types.ObjectId(studentId) }
            : { studentId: studentId };
        const student = await studentModel_1.Student.findOne(queryFilter);
        if (!student)
            return null;
        const totalFee = student.get("totalFee") || 0;
        const currentRemaining = student.get("remainingBalance") !== undefined
            ? student.get("remainingBalance")
            : totalFee;
        // Append history
        const nextInstallmentNumber = (student.paymentHistory?.length || 0) + 1;
        student.paymentHistory.push({
            installmentNumber: nextInstallmentNumber,
            amount: amountPaid,
            status: "COMPLETED",
            paidDate: new Date(),
        });
        // Dynamic calculations
        const newRemaining = currentRemaining - amountPaid;
        student.set("remainingBalance", newRemaining);
        student.paidInstallments = student.paymentHistory.length;
        if (newRemaining <= 0) {
            student.paymentStatus = "COMPLETED";
        }
        else {
            student.paymentStatus = "PARTIAL";
        }
        return await student.save();
    },
};
