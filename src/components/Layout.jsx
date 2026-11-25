import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Home, 
  Calendar, 
  Calculator, 
  Award, 
  User, 
  LogOut, 
  Smartphone, 
  ExternalLink,
  Menu,
  X,
  Users,
  Clock,
  Bell,
  Receipt,
  BookOpen,
  ChevronDown,
  Layers,
  Sparkles
} from 'lucide-react';
import { calculateOverallAttendance } from '../utils/attendanceCalculator';

export default function Layout({ children }) {
  const { studentData, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMoreDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setMoreDropdownOpen(false);
  }, [location.pathname]);

  const handleInstallClick = async () => {
    if (!installPrompt) {
      alert("To install this app on your device:\n• iOS: Tap the Share button in Safari, then select 'Add to Home Screen'.\n• Android: Tap the 3 dots in Chrome, then select 'Install App' or 'Add to Home screen'.");
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const p = studentData?.profile || {};
  const subjects = studentData?.attendance || [];
  const circulars = studentData?.circulars || [];
  const overallAttendance = calculateOverallAttendance(
    subjects, 
    p.attendanceThresholdTarget || 75
  );

  // Top primary navigation items (guaranteed to fit without overflow)
  const primaryNavItems = [
    { to: '/', label: 'Home', icon: Home, exact: true },
    { to: '/attendance', label: 'Attendance', icon: Calendar, badge: subjects.length > 0 ? `${overallAttendance.overallPercentage}%` : null },
    { to: '/timetable', label: 'Schedule', icon: Clock },
    { to: '/results', label: 'Marks & Results', icon: Award },
    { to: '/lookup', label: 'Classmates', icon: Users },
    { to: '/notices', label: 'Notices', icon: Bell, badge: circulars.length > 0 ? `${circulars.length}` : null },
  ];

  // Secondary items in the "More" dropdown
  const moreNavItems = [
    { to: '/fees', label: 'Fee Portal & Receipts', icon: Receipt, desc: 'Verified payments & clearance' },
    { to: '/courses', label: 'Enrolled Courses', icon: BookOpen, desc: 'Term credits & subjects' },
    { to: '/calculator', label: 'Bunk Calculator', icon: Calculator, desc: 'Target & safe bunks buffer' },
    { to: '/profile', label: 'Student Profile', icon: User, desc: 'Personal & academic records' }
  ];

  const isMoreActive = moreNavItems.some(item => location.pathname === item.to);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 pb-24 lg:pb-6">
      {/* Top university banner (desktop / tablet) */}
      <div className="hidden sm:block bg-slate-900 text-slate-300 text-xs py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-medium text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              ChalkPlus Academic Portal
            </span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:inline text-slate-400">
              Chitkara University Institute of Engineering & Technology
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-1.5 text-red-400 hover:text-red-300 font-bold bg-white/10 px-2 py-0.5 rounded transition"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
            <a 
              href="https://cuiet.codebrigade.in/" 
              target="_blank" 
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1 text-slate-400 hover:text-slate-200 font-semibold"
            >
              cuiet.codebrigade.in
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main desktop header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <div 
              onClick={() => navigate('/')} 
              className="flex items-center gap-2.5 cursor-pointer select-none shrink-0"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center text-white shadow-md shadow-red-500/20 font-black text-sm">
                C+
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-slate-900">
                    Chalk<span className="text-red-600 font-black">Plus</span>
                  </span>
                  <span className="px-1.5 py-0.2 text-[9px] font-bold uppercase rounded bg-red-100 text-red-800 tracking-wider">
                    PRO
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 hidden sm:block">
                  Academic & Performance Portal
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200">
              {primaryNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact 
                  ? location.pathname === item.to 
                  : location.pathname.startsWith(item.to);

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                        isActive ? 'bg-red-800 text-white' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}

              {/* More Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isMoreActive
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>More</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {moreDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-scaleUp">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
                      Student Services & Tools
                    </div>
                    {moreNavItems.map((subItem) => {
                      const SubIcon = subItem.icon;
                      const isSubActive = location.pathname === subItem.to;
                      return (
                        <div
                          key={subItem.to}
                          onClick={() => {
                            navigate(subItem.to);
                            setMoreDropdownOpen(false);
                          }}
                          className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition ${
                            isSubActive ? 'bg-red-50 text-red-700 font-bold' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                            isSubActive ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            <SubIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold leading-snug">{subItem.label}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{subItem.desc}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </nav>

            {/* Right User Card / Logout */}
            <div className="flex items-center gap-2.5">
              <div 
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 cursor-pointer p-1 rounded-xl hover:bg-slate-100 transition"
              >
                <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-inner">
                  {p.fullName ? p.fullName.split(' ').map(n => n[0]).join('').slice(0, 2) : 'CU'}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
                    {p.fullName || 'Student'}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {p.rollNumber || 'Active'}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                title="Sign Out of University Portal"
              >
                <LogOut className="w-4 h-4" />
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile native-style slide-down app sheet */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-4 animate-fadeIn max-h-[82vh] overflow-y-auto shadow-xl">
            {/* Student Mini Profile Card */}
            <div
              onClick={() => {
                navigate('/profile');
                setMobileMenuOpen(false);
              }}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-red-950 text-white flex items-center justify-between gap-3 shadow-md active:scale-[0.99] transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow">
                  {p.fullName ? p.fullName.split(' ').map(n => n[0]).join('').slice(0, 2) : 'CU'}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold truncate">{p.fullName || 'Chitkara Student'}</div>
                  <div className="text-[11px] text-slate-300 font-mono truncate">
                    {p.rollNumber || 'Active Session'}{p.group ? ` • ${p.group}` : ''}
                  </div>
                </div>
              </div>
              {subjects.length > 0 && (
                <div className="px-2.5 py-1 rounded-xl bg-white/10 border border-white/15 text-center shrink-0">
                  <div className="text-xs font-black text-emerald-400 font-mono">{overallAttendance.overallPercentage}%</div>
                  <div className="text-[9px] text-slate-300 uppercase">Attend</div>
                </div>
              )}
            </div>

            {/* 2-Column App Grid */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 px-1">
                All Portal Tools
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { to: '/', label: 'Dashboard', icon: Home },
                  { to: '/attendance', label: 'Attendance', icon: Calendar, badge: subjects.length > 0 ? `${overallAttendance.overallPercentage}%` : null },
                  { to: '/timetable', label: 'Schedule', icon: Clock },
                  { to: '/results', label: 'Marks & Results', icon: Award },
                  { to: '/courses', label: 'Courses', icon: BookOpen },
                  { to: '/notices', label: 'Notices', icon: Bell, badge: circulars.length > 0 ? `${circulars.length}` : null },
                  { to: '/fees', label: 'Fee Receipts', icon: Receipt },
                  { to: '/calculator', label: 'Bunk Calc', icon: Calculator },
                  { to: '/profile', label: 'My Profile', icon: User }
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) => `flex items-center justify-between p-3 rounded-2xl text-xs font-bold border transition active:scale-95 ${
                        isActive
                          ? 'bg-red-600 text-white border-red-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-black/10 font-mono shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}

                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleInstallClick();
                  }}
                  className="flex items-center gap-2 p-3 rounded-2xl text-xs font-bold border border-red-200 bg-red-50 text-red-700 active:scale-95 transition"
                >
                  <Smartphone className="w-4 h-4 shrink-0" />
                  <span className="truncate">Install App</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
        {children}
      </main>

      {/* Mobile Floating Glassmorphic App Dock */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 px-3 safe-pb pointer-events-none">
        <nav className="pointer-events-auto mx-auto max-w-md bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl px-1.5 py-1.5 shadow-2xl shadow-slate-900/40 flex items-center justify-around">
          {[
            { to: '/', label: 'Home', icon: Home, exact: true },
            { to: '/attendance', label: 'Attend', icon: Calendar, badge: subjects.length > 0 ? `${Math.round(overallAttendance.overallPercentage)}%` : null },
            { to: '/timetable', label: 'Schedule', icon: Clock },
            { to: '/results', label: 'Results', icon: Award },
            { to: '/profile', label: 'Profile', icon: User },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to);

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all active:scale-95 ${
                  isActive
                    ? 'bg-gradient-to-tr from-red-600 to-rose-500 text-white shadow-lg shadow-red-600/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon className="w-[18px] h-[18px]" />
                  {item.badge && !isActive && (
                    <span className="absolute -top-1.5 -right-3 px-1 rounded-full bg-emerald-500 text-[8px] font-black text-white leading-tight">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] mt-0.5 tracking-tight ${isActive ? 'font-extrabold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
