import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import {
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  Calendar,
  ShieldCheck,
  Sparkles,
  Loader2,
  KeyRound,
  RotateCcw,
  ChevronLeft,
  Eye,
  EyeOff,
  HelpCircle,
  ExternalLink,
  X
} from 'lucide-react';

export default function LoginPage() {
  const { setStudentData, setToken } = useAuth();
  const navigate = useNavigate();

  // Complete official Chalkpad academic sessions list
  const INITIAL_CHALKPAD_SESSIONS = [
    { id: '20', name: 'JulDec2026', isCurrent: true },
    { id: '19', name: 'JanJun2026' },
    { id: '18', name: 'Jul-Dec2025' },
    { id: '17', name: 'JanJun2025' },
    { id: '11', name: 'Jul-Dec2024' },
    { id: '10', name: 'JanJun2024' },
    { id: '9', name: 'Jul-Dec2023' },
    { id: '8', name: 'JanJun2023' },
    { id: '7', name: 'Jul-Dec 2022' },
    { id: '21', name: 'JanJun2027' },
    { id: '27', name: 'JulDec2027' },
    { id: '23', name: 'JanJun2028' },
    { id: '24', name: 'JulDec2028' },
    { id: '25', name: 'JanJun2029' },
    { id: '26', name: 'JulDec2029' }
  ];

  // Helper to dynamically calculate current month session
  const getCurrMonthSession = (list = INITIAL_CHALKPAD_SESSIONS) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; // 1-12
    const targetPrefix = month >= 7 ? 'jul' : 'jan';

    const match = list.find(s => {
      const clean = s.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return clean.includes(targetPrefix) && clean.includes(String(year));
    });

    return match ? match.id : '20';
  };

  // Login form states (defaulted automatically to current month session)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [sessionId, setSessionId] = useState(() => getCurrMonthSession(INITIAL_CHALKPAD_SESSIONS));
  const [sessions, setSessions] = useState(INITIAL_CHALKPAD_SESSIONS);

  // Interactive Security Check & 2FA OTP states
  const [requiresCaptcha, setRequiresCaptcha] = useState(false);
  const [captchaImage, setCaptchaImage] = useState(null);
  const [requiresOtp, setRequiresOtp] = useState(false);
  const [authSessionId, setAuthSessionId] = useState(null);
  const [otp, setOtp] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Countdown timer for OTP resend
  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Auto-refresh captcha widget preview gently if it's still loading/verifying
  useEffect(() => {
    if (!requiresCaptcha || !authSessionId || loading) return;
    const timer = setTimeout(() => {
      handleRefreshCaptcha(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, [requiresCaptcha, authSessionId, captchaImage, loading]);

  // Fetch real sessions from Chitkara server and auto-fill current month session
  useEffect(() => {
    apiFetch('/api/chalkpad/sessions')
      .then(({ data: d }) => {
        if (d.success && d.sessions?.length > 0) {
          setSessions(d.sessions);
          const currentId = d.currentSessionId || getCurrMonthSession(d.sessions);
          setSessionId(currentId);
        }
      })
      .catch(() => { });
  }, []);

  // Step 1: Submit Roll Number & Password
  const handleUniversityLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) return;

    setLoading(true);
    setError(null);

    try {
      const { data } = await apiFetch('/api/chalkpad/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password, sessionId })
      });

      if (data.success) {
        if (data.requiresCaptcha) {
          setRequiresCaptcha(true);
          setCaptchaImage(data.captchaImage);
          setAuthSessionId(data.authSessionId);
        } else if (data.requiresOtp) {
          // Chitkara university 2FA triggered
          setRequiresCaptcha(false);
          setRequiresOtp(true);
          setAuthSessionId(data.authSessionId);
          setOtpMessage(data.message || 'An OTP has been sent to your registered university mobile/email.');
          setResendCooldown(30);
          setOtp('');
        } else if (data.studentData) {
          // Direct login without OTP
          if (data.token) {
            setToken(data.token);
            sessionStorage.setItem('cuiet_session_token', data.token);
          }
          setStudentData(data.studentData);
          sessionStorage.setItem('cuiet_session_student_data', JSON.stringify(data.studentData));
          navigate('/');
        }
      } else {
        setError(data.error || 'Invalid University Roll Number or Password. Please check your credentials.');
      }
    } catch (err) {
      setError('Portal connection error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Step 1b: Forward human user click on the security check widget
  const handleCaptchaImageClick = async (e) => {
    if (loading || !authSessionId) return;
    const img = e.currentTarget;
    const rect = img.getBoundingClientRect();
    const scaleX = img.naturalWidth / rect.width;
    const scaleY = img.naturalHeight / rect.height;
    const clickX = Math.round((e.clientX - rect.left) * scaleX);
    const clickY = Math.round((e.clientY - rect.top) * scaleY);

    setLoading(true);
    setError(null);
    try {
      const { data } = await apiFetch('/api/chalkpad/captcha-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authSessionId, clickX, clickY })
      });

      if (data.success) {
        if (data.requiresCaptcha) {
          setCaptchaImage(data.captchaImage);
        } else if (data.requiresOtp) {
          setRequiresCaptcha(false);
          setRequiresOtp(true);
          setOtpMessage(data.message || 'An OTP has been sent to your registered university mobile/email.');
          setResendCooldown(30);
          setOtp('');
        } else if (data.studentData) {
          if (data.token) {
            setToken(data.token);
            sessionStorage.setItem('cuiet_session_token', data.token);
          }
          setStudentData(data.studentData);
          sessionStorage.setItem('cuiet_session_student_data', JSON.stringify(data.studentData));
          navigate('/');
        }
      } else {
        setError(data.error || 'Verification failed. Please try again.');
        setRequiresCaptcha(false);
      }
    } catch (err) {
      setError('Security check error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshCaptcha = async (silent = false) => {
    if (loading || !authSessionId) return;
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const { data } = await apiFetch('/api/chalkpad/captcha-refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authSessionId })
      });
      if (data.success) {
        if (data.requiresCaptcha) {
          setCaptchaImage(data.captchaImage);
        } else if (data.requiresOtp) {
          setRequiresCaptcha(false);
          setRequiresOtp(true);
          setOtpMessage(data.message || 'An OTP has been sent to your registered university mobile/email.');
          setResendCooldown(30);
          setOtp('');
        } else if (data.studentData) {
          if (data.token) {
            setToken(data.token);
            sessionStorage.setItem('cuiet_session_token', data.token);
          }
          setStudentData(data.studentData);
          sessionStorage.setItem('cuiet_session_student_data', JSON.stringify(data.studentData));
          navigate('/');
        }
      } else if (!silent) {
        setError(data.error || 'Session expired. Please sign in again.');
        setRequiresCaptcha(false);
      }
    } catch (err) {
      if (!silent) setError('Refresh error: ' + err.message);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim() || !authSessionId) return;

    setLoading(true);
    setError(null);

    try {
      const { data } = await apiFetch('/api/chalkpad/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authSessionId, otp: otp.trim() })
      });

      if (data.success && data.studentData) {
        if (data.token) {
          setToken(data.token);
          sessionStorage.setItem('cuiet_session_token', data.token);
        }
        setStudentData(data.studentData);
        sessionStorage.setItem('cuiet_session_student_data', JSON.stringify(data.studentData));
        navigate('/');
      } else {
        setError(data.error || 'Invalid OTP. Please check the code and try again.');
      }
    } catch (err) {
      setError('OTP verification error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || !authSessionId) return;
    setError(null);
    try {
      const { data } = await apiFetch('/api/chalkpad/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authSessionId })
      });
      if (data.success) {
        setResendCooldown(30);
        setOtpMessage('A fresh OTP has been sent to your registered mobile/email.');
      } else {
        setError(data.error || 'Could not resend OTP. If the session expired, please enter your credentials again.');
      }
    } catch (err) {
      setError('Resend error: ' + err.message);
    }
  };

  const handleBackToLogin = () => {
    setRequiresCaptcha(false);
    setCaptchaImage(null);
    setRequiresOtp(false);
    setAuthSessionId(null);
    setOtp('');
    setError(null);
  };

  // Pre-dashboard stage helper (1 = Credentials, 2 = Security Check, 3 = 2FA OTP)
  const currentStage = requiresOtp ? 3 : requiresCaptcha ? 2 : 1;

  return (
    <div className="min-h-screen relative flex flex-col justify-center items-center px-4 py-8 sm:py-12 overflow-hidden bg-slate-950">
      {/* Chitkara University Campus Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-105"
        style={{
          backgroundImage: "url('/images/chitkara-campus.jpg')",
        }}
      />

      {/* Dark Ambient Glassmorphic Overlay for Contrast & Readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/85 to-slate-950/95 backdrop-blur-[3px]" />

      {/* Red Ambient Glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-800/20 rounded-full blur-3xl pointer-events-none" />

      {/* Campus Location Badge */}
      <div className="hidden sm:flex absolute top-6 left-6 z-20 items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white text-[11px] font-semibold">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span className="text-slate-200">Chitkara University • Punjab Campus</span>
      </div>

      <div className="max-w-md w-full relative z-10">
        {/* University & App Header */}
        <div className="text-center mb-6">
          <div className="inline-flex w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-red-600 to-red-800 items-center justify-center text-white shadow-2xl shadow-red-600/40 font-black text-xl sm:text-2xl mb-3 border border-white/20 transform hover:scale-105 transition">
            C+
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight flex items-center justify-center gap-1.5">
            <span>Chalk</span>
            <span className="text-red-500">Plus</span>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-red-600/30 text-red-300 border border-red-500/30 font-bold tracking-wider uppercase ml-1">
              PRO
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            Chitkara University Academic Intelligence Portal
          </p>
        </div>

        {/* Interactive 3-Stage Stepper */}
        <div className="mb-4 px-2">
          <div className="flex items-center justify-between bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-2 text-[11px] font-bold">
            {[
              { step: 1, label: 'Sign In' },
              { step: 2, label: 'Security' },
              { step: 3, label: '2FA OTP' }
            ].map((s, idx) => {
              const isDone = currentStage > s.step;
              const isActive = currentStage === s.step;
              return (
                <React.Fragment key={s.step}>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : isDone
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-slate-400'
                  }`}>
                    <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-black ${
                      isActive ? 'bg-white text-red-600' : isDone ? 'bg-emerald-500 text-white' : 'bg-white/10 text-slate-400'
                    }`}>
                      {isDone ? '✓' : s.step}
                    </span>
                    <span>{s.label}</span>
                  </div>
                  {idx < 2 && (
                    <div className={`flex-1 h-0.5 mx-1.5 rounded-full transition-all ${
                      currentStage > s.step ? 'bg-emerald-400/70' : 'bg-white/15'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-8 shadow-2xl border border-white/20 animate-fadeIn">

          {/* Card Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {requiresOtp ? '2FA Verification' : requiresCaptcha ? 'Security Check' : 'Student Sign In'}
              </h2>
              <p className="text-xs text-slate-500">
                {requiresOtp
                  ? 'Enter the security code sent by Chitkara'
                  : requiresCaptcha
                  ? 'Click the verification box below to continue'
                  : 'Enter your university roll number and password'}
              </p>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
              requiresOtp ? 'bg-emerald-100 text-emerald-700' : requiresCaptcha ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700'
            }`}>
              {requiresOtp ? 'Step 3 of 3' : requiresCaptcha ? 'Step 2 of 3' : 'Step 1 of 3'}
            </span>
          </div>

          {/* Live Loading Progress Banner */}
          {loading && (
            <div className="mb-5 p-3.5 rounded-2xl bg-slate-900 text-white text-xs flex items-center gap-3 shadow-lg animate-fadeIn">
              <div className="w-8 h-8 rounded-xl bg-red-600/20 border border-red-500/30 flex items-center justify-center shrink-0">
                <Loader2 className="w-4 h-4 animate-spin text-red-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-extrabold text-white">
                  {requiresOtp
                    ? 'Fetching Attendance, Schedule & Marks...'
                    : requiresCaptcha
                    ? 'Verifying Security Check & Sending OTP...'
                    : 'Connecting to Chitkara Gateway...'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                  {requiresOtp
                    ? 'Syncing live data directly to your session'
                    : 'Please wait a few seconds'}
                </p>
              </div>
            </div>
          )}

          {/* Error Notice */}
          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold leading-relaxed">
              <div className="flex items-center gap-2 font-bold mb-1">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>Authentication Notice</span>
              </div>
              <p>{error}</p>
            </div>
          )}

          {/* VIEW 0: INTERACTIVE HUMAN SECURITY CHECK */}
          {requiresCaptcha ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-900 text-white text-xs leading-relaxed flex items-start gap-3 shadow-md">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="font-bold text-white text-[13px]">University Security Check</p>
                  <p className="text-slate-300 mt-0.5">
                    Click the checkbox inside the security box below. Once verified, you will proceed straight to OTP.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Live Chitkara Verification
                  </span>
                  <span className="text-slate-400 font-medium">Tap checkbox</span>
                </div>

                <div className="p-5 bg-gradient-to-b from-slate-50/70 to-white flex flex-col items-center justify-center relative min-h-[110px]">
                  {captchaImage ? (
                    <img
                      src={captchaImage}
                      alt="Chitkara Security Verification"
                      onClick={handleCaptchaImageClick}
                      className={`w-full max-w-[330px] rounded-xl border border-slate-200 shadow-sm cursor-pointer select-none transition-all ${loading ? 'opacity-50 pointer-events-none scale-[0.99]' : 'hover:border-red-400 hover:shadow-md active:scale-[0.99]'}`}
                    />
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-slate-500 py-4">
                      <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                      <span>Loading security box...</span>
                    </div>
                  )}

                  {loading && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
                      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shadow-lg">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                        <span>Checking verification...</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleRefreshCaptcha(false)}
                  disabled={loading}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold disabled:opacity-50 flex items-center gap-1.5 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Refresh Box</span>
                </button>

                <button
                  type="button"
                  onClick={handleBackToLogin}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-1 transition"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back to Login</span>
                </button>
              </div>
            </div>
          ) : requiresOtp ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium leading-relaxed flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-950">Chitkara Security Verification</p>
                  <p className="mt-0.5">{otpMessage}</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enter One-Time Password (OTP)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    placeholder="Enter OTP"
                    required
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    className="w-full text-base font-mono font-bold tracking-widest text-center pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !otp.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider transition-all shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying OTP & Loading Dashboard...</span>
                  </>
                ) : (
                  <>
                    <span>Verify & Open Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 disabled:opacity-50 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleBackToLogin}
                  className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Change Roll No</span>
                </button>
              </div>
            </form>
          ) : (
            /* VIEW 2: UNIVERSITY CREDENTIALS SCREEN */
            <form onSubmit={handleUniversityLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  University Roll No / Student ID
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. 251099XXXX"
                    required
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full text-xs font-mono font-bold pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Chalkpad Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-[11px] text-red-600 hover:text-red-800 font-semibold transition"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your university password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full text-xs font-medium pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none p-1 transition"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    Academic Session
                  </label>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Current Term Auto-selected
                  </span>
                </div>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={sessionId}
                    onChange={e => setSessionId(e.target.value)}
                    className="w-full text-xs font-semibold pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                  >
                    {sessions.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.id === '20' || s.isCurrent ? `★ ${s.name} (Current Active Session)` : s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider transition-all shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting to Chitkara Gateway...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In with University ID</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <span className="text-[11px] text-slate-400">
              Only real student accounts provided by Chitkara University are supported.
            </span>
          </div>
        </div>
      </div>

      {/* Forgot Password Recovery Modal */}
      {showForgotModal && (
        <div
          onClick={() => setShowForgotModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full bg-white rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-7 border border-slate-100"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-red-600" />
                <h3 className="font-extrabold text-slate-900 text-base">
                  Chalkpad Password Recovery
                </h3>
              </div>
              <button
                onClick={() => setShowForgotModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
              <p>
                Chitkara University manages student password resets directly through the official Chalkpad authentication server.
              </p>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span className="font-bold text-slate-900 block text-xs">How to reset your password:</span>
                <ol className="list-decimal pl-4 space-y-1 text-slate-700">
                  <li>Open the official Chitkara recovery portal.</li>
                  <li>Enter your registered <strong>Roll Number</strong> or <strong>Official Email</strong>.</li>
                  <li>An OTP or reset link will be sent to your registered university mobile & email.</li>
                </ol>
              </div>

              <div className="pt-2">
                <a
                  href="https://cuiet.codebrigade.in/forgotPassword/display"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-md shadow-red-600/25"
                >
                  <span>Open Official Chalkpad Recovery Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
                <strong>Need IT Helpdesk Support?</strong><br />
                If your registered phone number or email is inactive, contact the university administrative desk at <strong>helpdesk@chitkara.edu.in</strong>.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
