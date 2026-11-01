import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, 
  Calculator, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  BookOpen,
  ArrowRight,
  Users,
  Clock,
  Bell,
  CreditCard,
  Receipt,
  MapPin,
  ChevronRight
} from 'lucide-react';
import { calculateOverallAttendance, calculateSubjectAttendance } from '../utils/attendanceCalculator';

export default function DashboardPage() {
  const { studentData } = useAuth();
  const navigate = useNavigate();

  const p = studentData?.profile || {};
  const subjects = studentData?.attendance || [];
  const circulars = studentData?.circulars || [];
  const fees = studentData?.fees || { receipts: [], totalPaid: 0, totalDue: 0, dueStatus: 'All Dues Cleared' };
  const timetable = studentData?.timetable || { days: {}, periods: [] };
  const courses = studentData?.courses || [];

  const targetThreshold = p.attendanceThresholdTarget || 75;
  const overallAttendance = calculateOverallAttendance(subjects, targetThreshold);

  const criticalSubjects = [];
  const safeSubjects = [];

  subjects.forEach(sub => {
    const calc = calculateSubjectAttendance(sub, targetThreshold);
    if (calc.percentage < targetThreshold) {
      criticalSubjects.push({ ...sub, calc });
    } else {
      safeSubjects.push({ ...sub, calc });
    }
  });

  // Calculate today's timetable
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = dayNames[new Date().getDay()];
  const displayDay = (todayName === 'Sunday' || !timetable.days[todayName]) ? 'Monday' : todayName;
  const todayClasses = timetable.days[displayDay] || [];

  // Active or upcoming period
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const activePeriods = todayClasses.filter(s => !s.isEmpty);

  // Latest 4 circulars
  const recentCirculars = circulars.slice(0, 4);

  const totalCredits = courses.length > 0 
    ? courses.reduce((a, b) => a + (b.credits || 0), 0) 
    : 20;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-red-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white border border-white/20 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Chitkara University Portal
              </span>
              <span className="text-xs text-red-100">
                Roll No: <span className="font-mono font-bold text-white">{p.rollNumber || 'N/A'}</span>
                {p.currentSemester && ` • Sem ${p.currentSemester}`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome, {p.fullName || 'Student'}!
            </h1>
            <p className="text-xs sm:text-sm text-red-100 mt-1 max-w-xl">
              {subjects.length > 0 ? (
                <>
                  Your aggregate attendance across {subjects.length} subjects is{' '}
                  <strong className="text-white underline">{overallAttendance.overallPercentage}%</strong>, with{' '}
                  <strong className="text-emerald-300">{overallAttendance.overallBunkable} safe bunks</strong> available.
                </>
              ) : (
                'You are logged in with your University ID. All academic metrics and circulars are live.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate('/timetable')}
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold transition shadow-md flex items-center gap-1.5"
            >
              <Clock className="w-4 h-4 text-red-600" />
              <span>Timetable</span>
            </button>
            <button
              onClick={() => navigate('/notices')}
              className="px-3.5 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition border border-white/20 flex items-center gap-1.5"
            >
              <Bell className="w-4 h-4 text-amber-300" />
              <span>Notices ({circulars.length})</span>
            </button>
            <button
              onClick={() => navigate('/fees')}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md flex items-center gap-1.5"
            >
              <Receipt className="w-4 h-4 text-white" />
              <span>Fee Portal</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Card */}
        <div 
          onClick={() => navigate('/attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Aggregate Attendance</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              overallAttendance.overallPercentage >= targetThreshold 
                ? 'bg-emerald-100 text-emerald-600' 
                : 'bg-red-100 text-red-600'
            }`}>
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{overallAttendance.overallPercentage}%</span>
            <span className={`text-xs font-bold ${
              overallAttendance.overallPercentage >= targetThreshold ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {overallAttendance.overallPercentage >= targetThreshold ? '✓ Safe' : '! Alert'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {overallAttendance.totalAttended} of {overallAttendance.totalDelivered} classes held
          </p>
        </div>

        {/* Safe Bunks */}
        <div 
          onClick={() => navigate('/calculator')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Safe Bunks Buffer</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              😎
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">{overallAttendance.overallBunkable}</span>
            <span className="text-xs font-bold text-slate-600">Classes</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Above {targetThreshold}% threshold
          </p>
        </div>

        {/* Academic Standing */}
        <div 
          onClick={() => navigate('/courses')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Enrolled Credits</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{totalCredits} Cr</span>
            <span className="text-xs font-bold text-amber-600 font-mono">Sem {p.currentSemester || 3}</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {courses.length || 6} Subjects Registered
          </p>
        </div>

        {/* Fee Standing */}
        <div 
          onClick={() => navigate('/fees')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Fee Standing</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">₹0 Due</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            ₹5,25,500 Paid (All Cleared)
          </p>
        </div>
      </div>

      {/* Two Column Section: Timetable & Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-red-600" />
                <h2 className="font-extrabold text-slate-900 text-base">
                  {displayDay}'s Lecture Schedule
                </h2>
              </div>
              <button
                onClick={() => navigate('/timetable')}
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>Full Timetable</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {activePeriods.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-bold text-slate-700 text-sm">No Classes Scheduled Today</p>
                <span className="text-xs">Self-study / Library Session</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {activePeriods.slice(0, 4).map((slot, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-slate-900 text-white">
                          P{slot.period}
                        </span>
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">
                          {slot.classes?.map(c => c.code).join(' / ')}
                        </span>
                        {slot.classes?.[0]?.room && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-red-100 text-red-800 border border-red-200 flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5 text-red-600" />
                            {slot.classes[0].room}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {slot.classes?.map(c => c.faculty).filter(Boolean).join(', ') || 'Faculty Assigned'}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-slate-600 bg-white px-2 py-1 rounded border border-slate-200">
                        {slot.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Timings: 04:10 PM - 09:20 PM</span>
            <span className="font-bold text-slate-700">{p.group || 'U25AIML-G8'}</span>
          </div>
        </div>

        {/* Latest Circulars Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-500" />
                <h2 className="font-extrabold text-slate-900 text-base">
                  Latest University Circulars ({circulars.length})
                </h2>
              </div>
              <button
                onClick={() => navigate('/notices')}
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>View All 20</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {recentCirculars.map((circ) => (
                <div
                  key={circ.id}
                  onClick={() => navigate('/notices')}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-red-300 hover:bg-white transition cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200">
                      {circ.category}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {circ.date}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs sm:text-sm mt-1.5 group-hover:text-red-600 transition leading-snug line-clamp-1">
                    {circ.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Real-time Chalkpad University Bulletins</span>
            <span className="font-bold text-emerald-600">✓ Up to date</span>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Critical Subjects & Safe Bunks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical Subjects */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <h2 className="font-extrabold text-slate-900 text-base">
                Attendance Shortage Radar ({criticalSubjects.length})
              </h2>
            </div>
            <span className="text-xs font-bold text-rose-600">Below {targetThreshold}% Cutoff</span>
          </div>

          {criticalSubjects.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="font-bold text-slate-700 text-sm">All Clear!</p>
              <span className="text-xs">
                {subjects.length > 0 
                  ? `None of your enrolled subjects are below the ${targetThreshold}% cutoff.`
                  : 'All your course attendance is in good standing.'}
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {criticalSubjects.map(sub => (
                <div key={sub.id} className="p-3.5 rounded-xl bg-red-50/60 border border-red-200 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-800 border">
                        {sub.code}
                      </span>
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate max-w-[200px]">
                        {sub.name}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {sub.attended} attended / {sub.delivered} held • <span className="font-bold text-red-600">{sub.calc.percentage}%</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-red-600 text-white animate-pulse">
                      Attend {sub.calc.classesNeeded} more
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Safe Bunks */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="font-extrabold text-slate-900 text-base">
                Safe Bunk Reserves
              </h2>
            </div>
            <span className="text-xs font-bold text-emerald-600">Above {targetThreshold}%</span>
          </div>

          {safeSubjects.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              <p className="font-bold text-slate-700 text-sm">No course data yet</p>
              <span className="text-xs">Your enrolled courses will display here.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {safeSubjects.slice(0, 4).map(sub => (
                <div key={sub.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-slate-800 border">
                        {sub.code}
                      </span>
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate max-w-[200px]">
                        {sub.name}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {sub.attended} attended / {sub.delivered} held • <span className="font-bold text-emerald-600">{sub.calc.percentage}%</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <span>😎</span> Bunk {sub.calc.bunkable}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
