import React from 'react';
import { 
  GraduationCap, 
  Calendar, 
  Calculator, 
  Award, 
  User, 
  RefreshCw, 
  ExternalLink, 
  ShieldCheck, 
  Clock,
  Sparkles
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, student, overallAttendance, onOpenSyncModal }) {
  const p = student?.profile || {};
  const navItems = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'attendance', label: 'Attendance', icon: Calendar, badge: `${overallAttendance?.overallPercentage || 0}%` },
    { id: 'calculator', label: 'Attendance Calculator', icon: Calculator, badge: 'Smart' },
    { id: 'results', label: 'Results & Marks', icon: Award, badge: p.overallCgpa ? `${p.overallCgpa} CGPA` : 'Current' },
  ];

  const getAttendanceBadgeColor = (pct) => {
    if (pct >= 80) return 'bg-emerald-500 text-white';
    if (pct >= 75) return 'bg-amber-500 text-white';
    return 'bg-red-500 text-white animate-pulse';
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      {/* Top micro-bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-medium text-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              CUIET Chalkpad Portal Sync
            </span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline text-slate-400">
              Chitkara University Institute of Engineering & Technology
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-400 hidden sm:inline">
              Session: 2024-2025 (Odd Sem)
            </span>
            <a 
              href="https://cuiet.codebrigade.in/" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1 text-red-400 hover:text-red-300 font-semibold transition-colors"
            >
              cuiet.codebrigade.in
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('profile')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center text-white shadow-md shadow-red-500/20 font-extrabold text-xl">
              CU
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">
                  CUIET <span className="text-red-600 font-black">CHALKPAD</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded-md bg-red-100 text-red-800 tracking-wider">
                  PRO
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Academic Dashboard & Attendance Intelligence
              </p>
            </div>
          </div>

          {/* Quick Stats Pill */}
          <div className="hidden lg:flex items-center gap-3 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200/80 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Overall:</span>
              <span className={`px-2 py-0.5 rounded-full font-bold text-xs ${getAttendanceBadgeColor(overallAttendance.overallPercentage)}`}>
                {overallAttendance.overallPercentage}%
              </span>
            </div>
            <div className="h-3 w-px bg-slate-300"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Target:</span>
              <span className="font-bold text-slate-700">{p.attendanceThresholdTarget || 75}%</span>
            </div>
            <div className="h-3 w-px bg-slate-300"></div>
            <div className="flex items-center gap-1 text-slate-700 font-semibold">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>{p.overallCgpa || 'N/A'} CGPA</span>
            </div>
          </div>

          {/* Right Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenSyncModal}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all border border-slate-200 shadow-sm"
              title="Sync or Import Chalkpad Data"
            >
              <RefreshCw className="w-3.5 h-3.5 text-red-600" />
              <span className="hidden sm:inline">Chalkpad Sync</span>
            </button>

            {/* Student mini avatar */}
            <div 
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2.5 pl-2 cursor-pointer border-l border-slate-200 ml-1"
            >
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs shadow-inner">
                {(p.fullName || 'Student').split(' ').map(n => n[0]).join('')}
              </div>
              <div className="hidden xl:block text-left">
                <div className="text-xs font-bold text-slate-800 leading-tight">
                  {p.fullName || 'Student'}
                </div>
                <div className="text-[11px] text-slate-500 leading-tight font-mono">
                  {p.rollNumber || ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2 mt-3 pt-2 border-t border-slate-100 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-red-600 text-white shadow-sm shadow-red-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-md ${
                      isActive
                        ? 'bg-red-800/80 text-white'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

