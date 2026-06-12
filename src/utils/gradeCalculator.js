/**
 * Utility functions for calculating student grades and academic eligibility.
 */

/**
 * Calculates total and eligibility status for theory subjects (NIAT Schema).
 * - IA-1 (30) scaled down to 10
 * - IA-2 (30) scaled down to 10
 * - CIA-1 (10)
 * - CIA-2 (10)
 * - CIA-3 (5)
 * - CP (5)
 * - Total out of 50
 * - Eligibility: Pass if Total >= 20 (40% of 50), otherwise 'NE' (Not Eligible)
 * 
 * @param {number|string} ia1 - Internal Assessment 1 marks (out of 30)
 * @param {number|string} ia2 - Internal Assessment 2 marks (out of 30)
 * @param {number|string} cia1 - Continuous Internal Assessment 1 marks (out of 10)
 * @param {number|string} cia2 - Continuous Internal Assessment 2 marks (out of 10)
 * @param {number|string} cia3 - Continuous Internal Assessment 3 marks (out of 5)
 * @param {number|string} cp - Class Participation marks (out of 5)
 * @returns {object} { total, status, color }
 */
export function calculateTheoryMarks(ia1, ia2, cia1, cia2, cia3, cp) {
  const ia1Num = Number(ia1) || 0;
  const ia2Num = Number(ia2) || 0;
  const cia1Num = Number(cia1) || 0;
  const cia2Num = Number(cia2) || 0;
  const cia3Num = Number(cia3) || 0;
  const cpNum = Number(cp) || 0;

  const scaledIA1 = (ia1Num / 30) * 10;
  const scaledIA2 = (ia2Num / 30) * 10;

  const totalRaw = scaledIA1 + scaledIA2 + cia1Num + cia2Num + cia3Num + cpNum;
  // Round to 2 decimal places to avoid floating point binary errors
  const total = Math.round(totalRaw * 100) / 100;

  if (total < 20) {
    return {
      total,
      status: 'NE',
      color: 'text-slate-800 dark:text-slate-200 font-bold'
    };
  } else {
    return {
      total,
      status: 'Pass',
      color: 'text-emerald-600'
    };
  }
}

/**
 * Calculates total and eligibility status for lab subjects.
 * - CIA-1, CIA-2, CIA-3
 * - Total out of 30
 * - Eligibility: Pass if Total >= 12 (40% of 30), otherwise 'NE' (Not Eligible)
 * 
 * @param {number|string} cia1 - Continuous Internal Assessment 1 marks
 * @param {number|string} cia2 - Continuous Internal Assessment 2 marks
 * @param {number|string} cia3 - Continuous Internal Assessment 3 marks
 * @returns {object} { total, status }
 */
export function calculateLabMarks(cia1, cia2, cia3) {
  const cia1Num = Number(cia1) || 0;
  const cia2Num = Number(cia2) || 0;
  const cia3Num = Number(cia3) || 0;

  const totalRaw = cia1Num + cia2Num + cia3Num;
  const total = Math.round(totalRaw * 100) / 100;

  if (total < 12) {
    return {
      total,
      status: 'NE',
      color: 'text-slate-800 dark:text-slate-200 font-bold'
    };
  } else {
    return {
      total,
      status: 'Pass'
    };
  }
}
