import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Clock, 
  MapPin, 
  User, 
  Calendar, 
  Sparkles, 
  BookOpen, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  Coffee,
  ChevronRight
} from 'lucide-react';

export default function TimetablePage() {
  const { studentData } = useAuth();
  const p = studentData?.profile || {};
  const timetable = studentData?.timetable || { days: {}, periods: [] };
  const courses = studentData?.courses || [];

  // Map subject code to friendly subject name
  const courseNameMap = useMemo(() => {
    const map = {
      '24CSE0209': 'Database Management System',
      '24UNI0124': 'Cyber Security',
      '25CSE0202': 'Programming in Java',
      '25CSE0203': 'Front End Engineering-II',
      '25CSE0204': 'Object Oriented Programming',
      '25CAI0201': 'Statistics and Data Engineering'
    };
    courses.forEach(c => {
      if (c.code && c.name) map[c.code] = c.name;
    });
    return map;
  }, [courses]);

  // Determine current day of week (0 = Sun, 1 = Mon, ..., 6 = Sat)
  const currentDayIndex = new Date().getDay();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = dayNames[currentDayIndex];
  
  // Default selected day to today (or Monday if Sunday)
  const initialSelectedDay = (todayName === 'Sunday' || !timetable.days[todayName]) ? 'Monday' : todayName;
  const [selectedDay, setSelectedDay] = useState(initialSelectedDay);

  const availableDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Current time status calculation
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const periodsList = timetable.periods || [
    { period: 1, time: '04:10 PM - 05:00 PM', startMin: 16 * 60 + 10, endMin: 17 * 60 },
    { period: 2, time: '05:00 PM - 05:50 PM', startMin: 17 * 60, endMin: 17 * 60 + 50 },
    { period: 3, time: '05:50 PM - 06:40 PM', startMin: 17 * 60 + 50, endMin: 18 * 60 + 40 },
    { period: 4, time: '06:40 PM - 07:30 PM', startMin: 18 * 60 + 40, endMin: 19 * 60 + 30 },
    { period: 5, time: '07:50 PM - 08:30 PM', startMin: 19 * 60 + 50, endMin: 20 * 60 + 30 },
    { period: 6, time: '08:30 PM - 09:20 PM', startMin: 20 * 60 + 30, endMin: 21 * 60 + 20 }
  ];

  // Active or upcoming period for today
  const todaySchedule = timetable.days[todayName] || [];
  let currentActivePeriod = null;
  let nextUpcomingPeriod = null;

  if (todayName !== 'Sunday') {
    for (let i = 0; i < periodsList.length; i++) {
      const pInfo = periodsList[i];
      const start = pInfo.startMin || (16 * 60 + 10);
      const end = pInfo.endMin || (21 * 60 + 20);
      const sched = todaySchedule[i];

      if (currentMinutes >= start && currentMinutes <= end) {
        currentActivePeriod = { info: pInfo, schedule: sched };
        break;
      } else if (currentMinutes < start && !nextUpcomingPeriod && sched && !sched.isEmpty) {
        nextUpcomingPeriod = { info: pInfo, schedule: sched };
      }
    }
  }

  const activeDaySchedule = timetable.days[selectedDay] || [];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-slate-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-200 border border-red-400/30 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-red-300" />
                Official Academic Timetable
              </span>
              <span className="text-xs text-slate-300 font-mono">
                Class: {timetable.className || '2025-BE-CSE-AI&ML-3 SEM'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Class Schedule & Timings
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Authentic university lecture plan for Semester 3. Timings run from 04:10 PM to 09:20 PM across Lecture Halls & Labs.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/15 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white font-bold">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-300 font-semibold uppercase tracking-wider">
                Mentor Assigned
              </div>
              <div className="text-sm font-black text-white">
                {p.mentor || 'Lakshita (CET1003313)'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Class Indicator Status Banner */}
      {currentActivePeriod && !currentActivePeriod.schedule?.isEmpty ? (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 sm:p-5 rounded-2xl shadow-md flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-3 h-3 rounded-full bg-white animate-ping"></div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-100 flex items-center gap-1">
                <span>Happening Now (Period {currentActivePeriod.info.period})</span>
              </div>
              <div className="text-base sm:text-lg font-black mt-0.5">
                {currentActivePeriod.schedule.classes?.map(c => courseNameMap[c.code] || c.code).join(' / ')}
              </div>
              <div className="text-xs text-emerald-100 mt-0.5 flex items-center gap-2">
                <span>Room: {currentActivePeriod.schedule.classes?.map(c => c.room).join(', ')}</span>
                <span>•</span>
                <span>Faculty: {currentActivePeriod.schedule.classes?.map(c => c.faculty).join(', ')}</span>
              </div>
            </div>
          </div>
          <span className="hidden sm:inline-block px-3 py-1 bg-white/20 rounded-lg text-xs font-mono font-bold">
            {currentActivePeriod.info.time}
          </span>
        </div>
      ) : nextUpcomingPeriod && !nextUpcomingPeriod.schedule?.isEmpty ? (
        <div className="bg-blue-50 border border-blue-200 text-slate-800 p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                Next Upcoming Class Today • Period {nextUpcomingPeriod.info.period} ({nextUpcomingPeriod.info.time})
              </div>
              <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                {nextUpcomingPeriod.schedule.classes?.map(c => `${courseNameMap[c.code] || c.code} (${c.room})`).join(' • ')}
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-blue-700 bg-blue-100 px-3 py-1 rounded-lg">
            Upcoming
          </span>
        </div>
      ) : null}

      {/* Day Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {availableDays.map((day) => {
          const isSelected = selectedDay === day;
          const isToday = todayName === day;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                isSelected
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span>{day}</span>
              {isToday && (
                <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                  isSelected ? 'bg-red-800 text-white' : 'bg-red-100 text-red-700'
                }`}>
                  Today
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Daily Periods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeDaySchedule.map((slot, index) => {
          const pInfo = periodsList[index] || { period: slot.period, time: slot.time };
          const isEmpty = slot.isEmpty;

          // Break between Period 4 & Period 5
          const showBreakNotice = index === 4;

          return (
            <React.Fragment key={slot.period}>
              {showBreakNotice && (
                <div className="col-span-full bg-amber-50/80 border border-amber-200/80 rounded-2xl p-3 px-4 flex items-center justify-between text-xs text-amber-900 font-bold">
                  <div className="flex items-center gap-2">
                    <Coffee className="w-4 h-4 text-amber-700" />
                    <span>Evening Refreshment & Transition Break (07:30 PM - 07:50 PM • 20 mins)</span>
                  </div>
                  <span className="text-[11px] text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-md">
                    Campus Break
                  </span>
                </div>
              )}

              <div className={`p-5 rounded-2xl border transition-all ${
                isEmpty 
                  ? 'bg-slate-50/60 border-slate-200/60 opacity-80' 
                  : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
              }`}>
                {/* Period Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-black">
                      {slot.period}
                    </span>
                    <span className="text-xs font-bold text-slate-800">
                      Period {slot.period}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    {slot.time}
                  </span>
                </div>

                {isEmpty ? (
                  <div className="py-6 text-center text-slate-400">
                    <CheckCircle2 className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                    <p className="text-xs font-bold text-slate-500">No Scheduled Class</p>
                    <span className="text-[11px] text-slate-400">Self-study / Library Session</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {slot.classes && slot.classes.map((cls, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-white text-slate-800 border border-slate-200">
                              {cls.code}
                            </span>
                            <h4 className="font-bold text-slate-900 text-sm mt-1 leading-snug">
                              {courseNameMap[cls.code] || cls.code}
                            </h4>
                          </div>

                          {cls.room && (
                            <span className="px-2 py-0.5 rounded-lg text-xs font-extrabold bg-red-100 text-red-800 border border-red-200 flex items-center gap-1 shrink-0">
                              <MapPin className="w-3 h-3 text-red-600" />
                              {cls.room}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/50">
                          <div className="flex items-center gap-1 text-slate-600 font-medium truncate max-w-[170px]">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{cls.faculty || 'Faculty Assigned'}</span>
                          </div>

                          {cls.group && (
                            <span className="text-[10px] font-mono font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                              {cls.group}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Classroom Directory Note */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-red-600" />
          University Timetable Notes & Room Keys
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <strong className="text-slate-900 block mb-0.5">LH-501 (Lecture Hall)</strong>
            <span>Main classroom for Database Systems, Cyber Security, OOP & Data Engineering lectures.</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <strong className="text-slate-900 block mb-0.5">MB203 (Main Building)</strong>
            <span>Computer Laboratory & Programming in Java hands-on practical workstations.</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <strong className="text-slate-900 block mb-0.5">Group U25AIML-G8</strong>
            <span>Designated student cluster for Bachelor of Engineering (CSE - AI & ML) Sem 3.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

