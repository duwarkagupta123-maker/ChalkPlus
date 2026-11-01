import React, { createContext, useContext, useState, useEffect } from 'react';
import { emptyStudentData } from '../data/mockData';
import { apiFetch } from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Clear any legacy persistent localStorage to prevent stale data
  useEffect(() => {
    try {
      localStorage.removeItem('cuiet_auth_token');
      localStorage.removeItem('cuiet_real_student_data');
    } catch (e) {}
  }, []);

  // Use sessionStorage so when the browser tab or app is closed, session is completely wiped
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem('cuiet_session_token') || null;
    } catch (e) {
      return null;
    }
  });

  const [studentData, setStudentData] = useState(() => {
    try {
      const saved = sessionStorage.getItem('cuiet_session_student_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.profile) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return emptyStudentData;
  });

  const [loading, setLoading] = useState(false);

  // Sync token to sessionStorage
  useEffect(() => {
    if (token) {
      sessionStorage.setItem('cuiet_session_token', token);
      apiFetch('/api/student/current', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(({ data: d }) => {
          if (d.success && d.studentData) {
            setStudentData(d.studentData);
          }
        })
        .catch(() => {});
    } else {
      sessionStorage.removeItem('cuiet_session_token');
    }
  }, [token]);

  // Sync student data to sessionStorage
  useEffect(() => {
    try {
      if (studentData && studentData.profile && studentData.profile.rollNumber) {
        sessionStorage.setItem('cuiet_session_student_data', JSON.stringify(studentData));
      } else {
        sessionStorage.removeItem('cuiet_session_student_data');
      }
    } catch (e) {
      console.error(e);
    }
  }, [studentData]);

  // Logout - completely resets memory and session storage
  const logout = () => {
    setToken(null);
    setStudentData(emptyStudentData);
    try {
      sessionStorage.clear();
      localStorage.clear();
    } catch (e) {}
  };

  const isAuthenticated = !!(token && studentData && studentData.profile && studentData.profile.rollNumber);

  return (
    <AuthContext.Provider
      value={{
        token,
        setToken,
        studentData,
        setStudentData,
        loading,
        logout,
        isAuthenticated
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
