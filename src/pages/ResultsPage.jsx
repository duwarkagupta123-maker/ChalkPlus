import React from 'react';
import { useAuth } from '../context/AuthContext';
import ResultView from '../components/ResultView';

export default function ResultsPage() {
  const { studentData } = useAuth();

  return (
    <ResultView student={studentData} />
  );
}

