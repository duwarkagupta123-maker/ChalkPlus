import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AttendanceView from '../components/AttendanceView';
import { calculateOverallAttendance } from '../utils/attendanceCalculator';

export default function AttendancePage() {
  const { studentData, setStudentData } = useAuth();
  const navigate = useNavigate();

  const overallAttendance = calculateOverallAttendance(
    studentData.attendance,
    studentData.profile?.attendanceThresholdTarget || 75
  );

  return (
    <AttendanceView
      student={studentData}
      setStudent={setStudentData}
      overallAttendance={overallAttendance}
      setActiveTab={(tab) => {
        if (tab === 'calculator') navigate('/calculator');
        else if (tab === 'results') navigate('/results');
        else if (tab === 'profile') navigate('/profile');
        else navigate('/');
      }}
      setSelectedSubjectForCalc={(subId) => {
        navigate(`/calculator?subjectId=${subId}`);
      }}
    />
  );
}

