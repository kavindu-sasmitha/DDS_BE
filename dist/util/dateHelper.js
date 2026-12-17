"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculatePracticalDate = void 0;
/**
 * Calculates the practical training start date by adding exactly 2 months to the theory exam date.
 * @param examDate The date of the theory examination
 */
const calculatePracticalDate = (examDate) => {
    const practicalDate = new Date(examDate);
    practicalDate.setMonth(practicalDate.getMonth() + 2);
    return practicalDate;
};
exports.calculatePracticalDate = calculatePracticalDate;
