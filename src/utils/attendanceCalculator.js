/**
 * Chalkpad CUIET Attendance Calculation Engine
 * Replicates the exact arithmetic used in Chitkara University portals & Chalkpad Pro
 */

export function calculateSubjectAttendance(subject, targetPercent = 75) {
  const factor = subject.lectureDurationMode === 2 ? 2 : 1;
  const delivered = Number(subject.delivered) || 0;
  const attended = Number(subject.attended) || 0;
  const dutyLeave = Number(subject.dutyLeave) || 0;
  const medicalLeave = Number(subject.medicalLeave) || 0;

  // Base total attended including approved institutional leaves
  const totalAttended = attended + dutyLeave + medicalLeave;

  if (delivered === 0) {
    return {
      percentage: 100,
      delivered: 0,
      attended: 0,
      dutyLeave: 0,
      medicalLeave: 0,
      bunkable: 0,
      classesNeeded: 0,
      status: 'safe',
      effectiveDelivered: 0,
      effectiveAttended: 0
    };
  }

  const percentage = Number(((totalAttended / delivered) * 100).toFixed(2));
  const targetFraction = targetPercent / 100;

  // Effective units if in 2x block mode
  const effDelivered = Math.floor(delivered / factor);
  const effAttended = Math.floor(totalAttended / factor);

  let bunkable = 0;
  let classesNeeded = 0;
  let status = 'safe'; // 'safe', 'warning', 'critical'

  if (percentage >= targetPercent) {
    // Formula for safe bunks: floor((totalAttended / targetFraction) - delivered)
    // In terms of block classes:
    bunkable = Math.floor((effAttended / targetFraction) - effDelivered);
    if (bunkable < 0) bunkable = 0;
    status = bunkable === 0 ? 'warning' : 'safe';
  } else {
    // Formula for classes needed: ceil((targetFraction * delivered - totalAttended) / (1 - targetFraction))
    classesNeeded = Math.ceil((targetFraction * effDelivered - effAttended) / (1 - targetFraction));
    if (classesNeeded < 0) classesNeeded = 0;
    status = percentage >= (targetPercent - 10) ? 'warning' : 'critical';
  }

  return {
    percentage,
    delivered,
    attended: totalAttended,
    dutyLeave,
    medicalLeave,
    rawAttended: attended,
    bunkable,
    classesNeeded,
    status,
    effectiveDelivered: effDelivered,
    effectiveAttended: effAttended,
    mode: factor
  };
}

/**
 * Calculate overall summary stats across all enrolled subjects
 */
export function calculateOverallAttendance(subjects, targetPercent = 75) {
  if (!subjects || subjects.length === 0) {
    return {
      overallPercentage: 0,
      totalDelivered: 0,
      totalAttended: 0,
      totalDutyLeaves: 0,
      safeSubjectsCount: 0,
      criticalSubjectsCount: 0,
      overallBunkable: 0,
      overallClassesNeeded: 0
    };
  }

  let totalDelivered = 0;
  let totalAttended = 0;
  let totalDutyLeaves = 0;
  let safeCount = 0;
  let criticalCount = 0;

  subjects.forEach(sub => {
    const calc = calculateSubjectAttendance(sub, targetPercent);
    totalDelivered += Number(sub.delivered) || 0;
    totalAttended += (Number(sub.attended) || 0) + (Number(sub.dutyLeave) || 0) + (Number(sub.medicalLeave) || 0);
    totalDutyLeaves += Number(sub.dutyLeave) || 0;

    if (calc.percentage >= targetPercent) {
      safeCount++;
    } else {
      criticalCount++;
    }
  });

  const overallPercentage = totalDelivered > 0 ? Number(((totalAttended / totalDelivered) * 100).toFixed(2)) : 100;
  const targetFraction = targetPercent / 100;

  let overallBunkable = 0;
  let overallClassesNeeded = 0;

  if (overallPercentage >= targetPercent) {
    overallBunkable = Math.floor((totalAttended / targetFraction) - totalDelivered);
  } else {
    overallClassesNeeded = Math.ceil((targetFraction * totalDelivered - totalAttended) / (1 - targetFraction));
  }

  return {
    overallPercentage,
    totalDelivered,
    totalAttended,
    totalDutyLeaves,
    safeSubjectsCount: safeCount,
    criticalSubjectsCount: criticalCount,
    overallBunkable: Math.max(0, overallBunkable),
    overallClassesNeeded: Math.max(0, overallClassesNeeded),
    status: overallPercentage >= targetPercent ? 'safe' : (overallPercentage >= targetPercent - 10 ? 'warning' : 'critical')
  };
}

/**
 * Simulate what-if scenario for a single subject
 * attendedChange: positive for classes attended
 * missedChange: positive for classes missed
 */
export function simulateAttendance(delivered, attended, attendedChange = 0, missedChange = 0) {
  const newDelivered = delivered + attendedChange + missedChange;
  const newAttended = attended + attendedChange;
  if (newDelivered === 0) return 100;
  return Number(((newAttended / newDelivered) * 100).toFixed(2));
}

