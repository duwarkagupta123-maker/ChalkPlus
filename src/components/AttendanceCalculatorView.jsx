import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Clock, 
  ShieldAlert, 
  Sliders, 
  ArrowRight,
  Flame,
  RotateCcw
} from 'lucide-react';
import { calculateSubjectAttendance, calculateOverallAttendance, simulateAttendance } from '../utils/attendanceCalculator';

export default function AttendanceCalculatorView({ 
  student, 
  selectedSubjectId, 
  setSelectedSubjectId 
}) {
  const subjects = student?.attendance || [];
  
  // Calculator settings
  const [targetPercentage, setTargetPercentage] = useState(student?.profile?.attendanceThresholdTarget || 75);
  const [activeSubjectId, setActiveSubjectId] = useState(selectedSubjectId || (subjects[0] ? subjects[0].id : 'all'));
  
  // What-If Simulation counters
  const [simAttend, setSimAttend] = useState(0);
  const [simBunk, setSimBunk] = useState(0);

  // Sync if selectedSubjectId prop changes
  useEffect(() => {
    if (selectedSubjectId) {
      setActiveSubjectId(selectedSubjectId);
    }
  }, [selectedSubjectId]);

  // Reset simulation when switching subject
  const handleSubjectChange = (id) => {
    setActiveSubjectId(id);
    setSimAttend(0);
    setSimBunk(0);
  };

  // Find active subject or aggregate
  const activeSubject = subjects.find(s => s.id === activeSubjectId);
  const isAggregate = activeSubjectId === 'all';

  // Base values
  let delivered = 0;
  let attended = 0;
  let factor = 1;
  let subjectName = "All Subjects Combined";
  let subjectCode = "AGGREGATE";

  if (isAggregate) {
    subjects.forEach(s => {
      delivered += Number(s.delivered) || 0;
      attended += (Number(s.attended) || 0) + (Number(s.dutyLeave) || 0) + (Number(s.medicalLeave) || 0);
    });
  } else if (activeSubject) {
    factor = activeSubject.lectureDurationMode === 2 ? 2 : 1;
    delivered = Number(activeSubject.delivered) || 0;
    attended = (Number(activeSubject.attended) || 0) + (Number(activeSubject.dutyLeave) || 0) + (Number(activeSubject.medicalLeave) || 0);
    subjectName = activeSubject.name;
    subjectCode = activeSubject.code;
  }

  // Current calculation
  const currentPercentage = delivered > 0 ? Number(((attended / delivered) * 100).toFixed(2)) : 100;
  const targetFraction = targetPercentage / 100;

  // Bunks and recoveries
  let bunkable = 0;
  let classesNeeded = 0;

  if (currentPercentage >= targetPercentage) {
    bunkable = Math.floor((attended / targetFraction) - delivered);
    if (factor === 2) bunkable = Math.floor(bunkable / 2);
    if (bunkable < 0) bunkable = 0;
  } else {
    classesNeeded = Math.ceil((targetFraction * delivered - attended) / (1 - targetFraction));
    if (factor === 2) classesNeeded = Math.ceil(classesNeeded / 2);
    if (classesNeeded < 0) classesNeeded = 0;
  }

  // Simulated calculation
  // Each simulated class is multiplied by factor
  const simDelivered = delivered + (simAttend * factor) + (simBunk * factor);
  const simAttended = attended + (simAttend * factor);
  const projectedPercentage = simDelivered > 0 ? Number(((simAttended / simDelivered) * 100).toFixed(2)) : currentPercentage;
  const percentageDelta = Number((projectedPercentage - currentPercentage).toFixed(2));

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-600/30 text-red-300 border border-red-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                CUIET Smart Attendance Engine
              </span>
              <span className="text-xs text-slate-400">Target Threshold: {targetPercentage}%</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Attendance & Bunk Simulator
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Calculate exact bunk safety, determine required class streaks to clear the 75% cutoff, and simulate your attendance after upcoming classes.
            </p>
          </div>

          {/* Target percentage selector */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15">
            <span className="text-xs font-bold text-slate-300 block mb-2">Set Minimum Target:</span>
            <div className="flex items-center gap-1.5">
              {[75, 80, 85, 90].map(pct => (
                <button
                  key={pct}
                  onClick={() => setTargetPercentage(pct)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    targetPercentage === pct
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/40'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Simulation Sandbox (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Subject Switcher Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Select Subject to Simulate
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleSubjectChange('all')}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  isAggregate
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All Subjects Aggregate
              </button>
              {subjects.map(s => (
                <button
                  key={s.id}
                  onClick={() => handleSubjectChange(s.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeSubjectId === s.id
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-80">{s.code}</span>
                  <span className="truncate max-w-[120px]">{s.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Simulation Sandbox */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-red-600" />
                <div>
                  <h2 className="font-extrabold text-slate-900 text-base">
                    What-If Simulation Sandbox
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    {subjectCode} • {subjectName} {factor === 2 && '(2x Block Lab Class)'}
                  </p>
                </div>
              </div>

              {(simAttend > 0 || simBunk > 0) && (
                <button
                  onClick={() => { setSimAttend(0); setSimBunk(0); }}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>

            {/* Slider 1: Classes to Attend */}
            <div className="mt-6 space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/60">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                    <span className="text-xs font-bold text-emerald-900">
                      Upcoming Classes You Will Attend
                    </span>
                  </div>
                  <span className="text-base font-black text-emerald-700 font-mono">
                    +{simAttend} {factor === 2 ? 'Sessions (2x)' : 'Classes'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  value={simAttend}
                  onChange={e => setSimAttend(Number(e.target.value))}
                  className="w-full h-2 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between text-[10px] text-emerald-700/80 font-bold mt-1">
                  <span>0</span>
                  <span>5</span>
                  <span>10</span>
                  <span>15</span>
                  <span>20</span>
                  <span>25</span>
                </div>
              </div>

              {/* Slider 2: Classes to Bunk */}
              <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200/60">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                    <span className="text-xs font-bold text-rose-900">
                      Upcoming Classes You Plan to Bunk / Miss
                    </span>
                  </div>
                  <span className="text-base font-black text-rose-700 font-mono">
                    +{simBunk} {factor === 2 ? 'Sessions (2x)' : 'Classes'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  value={simBunk}
                  onChange={e => setSimBunk(Number(e.target.value))}
                  className="w-full h-2 bg-rose-200 rounded-lg appearance-none cursor-pointer accent-rose-600"
                />
                <div className="flex justify-between text-[10px] text-rose-700/80 font-bold mt-1">
                  <span>0</span>
                  <span>5</span>
                  <span>10</span>
                  <span>15</span>
                  <span>20</span>
                  <span>25</span>
                </div>
              </div>
            </div>

            {/* Projected Result Card */}
            <div className="mt-6 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-lg">
              <span className="text-[11px] uppercase font-bold tracking-wider text-slate-400">
                Projected Attendance After Scenario
              </span>

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 mt-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-black text-white tracking-tight">
                    {projectedPercentage}%
                  </span>
                  <div className="flex items-center gap-1 font-mono text-sm font-bold">
                    {percentageDelta > 0 ? (
                      <span className="text-emerald-400 flex items-center">
                        <TrendingUp className="w-4 h-4 mr-0.5" />
                        +{percentageDelta}%
                      </span>
                    ) : percentageDelta < 0 ? (
                      <span className="text-rose-400 flex items-center">
                        <TrendingDown className="w-4 h-4 mr-0.5" />
                        {percentageDelta}%
                      </span>
                    ) : (
                      <span className="text-slate-400">No Change</span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400">Held vs Attended</span>
                  <p className="font-mono text-sm font-bold text-slate-200">
                    {simAttended} / {simDelivered} lectures
                  </p>
                </div>
              </div>

              {/* Status Message */}
              <div className="mt-4 pt-4 border-t border-slate-700/80 flex items-center justify-between text-xs">
                {projectedPercentage >= targetPercentage ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Eligible for Exams! Projected attendance is above {targetPercentage}%.
                  </span>
                ) : (
                  <span className="text-rose-400 font-bold flex items-center gap-1.5 animate-pulse">
                    <AlertCircle className="w-4 h-4" />
                    Warning! Projected attendance will fall below {targetPercentage}% cutoff!
                  </span>
                )}
                <span className="text-[11px] text-slate-400">
                  Cutoff: {targetPercentage}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Bunk Intelligence & Guidance (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Safe Bunk or Urgent Recovery Box */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h3 className="font-extrabold text-slate-900 text-base mb-1">
              Current Status & Roadmap
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Based on Chitkara {targetPercentage}% attendance cutoff
            </p>

            {currentPercentage >= targetPercentage ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">😎</span>
                  <h4 className="font-black text-emerald-900 text-lg">Safe Zone!</h4>
                </div>
                <p className="text-sm font-semibold text-emerald-800 leading-relaxed">
                  You can safely skip up to <span className="font-black text-xl text-emerald-950 underline">{bunkable}</span> upcoming classes without falling below {targetPercentage}%.
                </p>
                <div className="mt-3 text-xs text-emerald-700 font-medium">
                  {bunkable > 0 
                    ? `After ${bunkable} bunks, your attendance will be exactly at ${targetPercentage}%.` 
                    : `You are exactly at the margin! Do not miss any upcoming lectures.`}
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-950 animate-pulse">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">🚨</span>
                  <h4 className="font-black text-red-900 text-lg">Attendance Shortage!</h4>
                </div>
                <p className="text-sm font-semibold text-red-800 leading-relaxed">
                  You must attend the next <span className="font-black text-xl text-red-950 underline">{classesNeeded}</span> consecutive classes without missing any to reach {targetPercentage}%.
                </p>
                <div className="mt-3 text-xs text-red-700 font-medium">
                  Missing even one class now will increase the required streak!
                </div>
              </div>
            )}

            {/* Quick Math Breakdown */}
            <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Current Percentage:</span>
                <span className="font-bold text-slate-900">{currentPercentage}%</span>
              </div>
              <div className="flex justify-between">
                <span>Lectures Attended:</span>
                <span className="font-bold text-slate-900">{attended}</span>
              </div>
              <div className="flex justify-between">
                <span>Lectures Delivered:</span>
                <span className="font-bold text-slate-900">{delivered}</span>
              </div>
              <div className="flex justify-between">
                <span>Lecture Format:</span>
                <span className="font-bold text-purple-700">{factor}x ({factor === 2 ? '100 min block' : '50 min single'})</span>
              </div>
              <div className="flex justify-between font-bold text-red-600">
                <span>Minimum Required:</span>
                <span>{targetPercentage}%</span>
              </div>
            </div>
          </div>

          {/* Quick Target Scenarios */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" />
              Target Sensitivity Table
            </h3>

            <div className="space-y-2 text-xs">
              {[75, 80, 85, 90].map(pct => {
                const tf = pct / 100;
                let b = 0;
                let req = 0;
                if (currentPercentage >= pct) {
                  b = Math.floor((attended / tf) - delivered);
                  if (factor === 2) b = Math.floor(b / 2);
                  if (b < 0) b = 0;
                } else {
                  req = Math.ceil((tf * delivered - attended) / (1 - tf));
                  if (factor === 2) req = Math.ceil(req / 2);
                  if (req < 0) req = 0;
                }

                return (
                  <div 
                    key={pct}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      targetPercentage === pct
                        ? 'bg-red-50 border-red-200 font-bold text-slate-900'
                        : 'bg-slate-50 border-slate-100 text-slate-700'
                    }`}
                  >
                    <span className="font-bold">{pct}% Target:</span>
                    {currentPercentage >= pct ? (
                      <span className="text-emerald-700 font-bold">
                        Bunk {b} safely
                      </span>
                    ) : (
                      <span className="text-rose-700 font-bold">
                        Attend {req} classes
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Subject-Wise Fast Simulation Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div>
            <h2 className="font-extrabold text-slate-900 text-base">
              All Subjects Live Bunk & Recovery Status
            </h2>
            <p className="text-xs text-slate-500">
              Quick breakdown across your current {subjects.length} registered subjects
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            Target: {targetPercentage}%
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {subjects.map(sub => {
            const calc = calculateSubjectAttendance(sub, targetPercentage);
            const isSafe = calc.percentage >= targetPercentage;

            return (
              <div 
                key={sub.id}
                onClick={() => handleSubjectChange(sub.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                  activeSubjectId === sub.id
                    ? 'border-red-500 ring-2 ring-red-500/20 bg-red-50/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    {sub.code}
                  </span>
                  <span className={`text-xs font-black ${
                    calc.percentage >= 80 
                      ? 'text-emerald-600' 
                      : calc.percentage >= targetPercentage 
                      ? 'text-amber-600' 
                      : 'text-red-600'
                  }`}>
                    {calc.percentage}%
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-xs truncate" title={sub.name}>
                  {sub.name}
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {sub.attended} attended of {sub.delivered}
                </p>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  {isSafe ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1 text-[11px]">
                      <span>😎</span> Bunk {calc.bunkable}
                    </span>
                  ) : (
                    <span className="text-red-700 font-bold flex items-center gap-1 text-[11px]">
                      <span>🚨</span> Attend {calc.classesNeeded}
                    </span>
                  )}
                  <span className="text-[10px] text-slate-400 font-mono">
                    {sub.lectureDurationMode}x
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

