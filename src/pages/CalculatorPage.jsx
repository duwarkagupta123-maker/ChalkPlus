import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AttendanceCalculatorView from '../components/AttendanceCalculatorView';

export default function CalculatorPage() {
  const { studentData } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const subjectIdParam = searchParams.get('subjectId');

  return (
    <AttendanceCalculatorView
      student={studentData}
      selectedSubjectId={subjectIdParam}
      setSelectedSubjectId={(id) => {
        setSearchParams({ subjectId: id });
      }}
    />
  );
}

