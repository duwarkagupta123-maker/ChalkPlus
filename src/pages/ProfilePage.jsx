import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileView from '../components/ProfileView';
import { calculateOverallAttendance } from '../utils/attendanceCalculator';

export default function ProfilePage() {
  const { studentData, setStudentData } = useAuth();
  const navigate = useNavigate();

  const overallAttendance = calculateOverallAttendance(
    studentData.attendance,
    studentData.profile?.attendanceThresholdTarget || 75
  );

  return (
    <ProfileView
      student={studentData}
      setStudent={setStudentData}
      setActiveTab={(tab) => {
        if (tab === 'attendance') navigate('/attendance');
        else if (tab === 'calculator') navigate('/calculator');
        else if (tab === 'results') navigate('/results');
        else navigate('/');
      }}
      overallAttendance={overallAttendance}
    />
  );
}

