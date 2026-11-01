import React, { useState } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Search, 
  Filter, 
  Clock, 
  Sparkles, 
  Plus, 
  Calculator, 
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { calculateSubjectAttendance } from '../utils/attendanceCalculator';

export default function AttendanceView({ 
  student, 
  setStudent, 
  overallAttendance, 
  setActiveTab, 
  setSelectedSubjectForCalc 
}) {
  const [filter, setFilter] = useState('all'); // 'all', 'safe', 'critical', 'lab'
  const [searchQuery, setSearchQuery] = useState('');
  const [targetPercentage, setTargetPercentage] = useState(student?.profile?.attendanceThresholdTarget || 75);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  // New subject state
  const [newSub, setNewSub] = useState({
    code: '',
    name: '',
    type: 'Lecture / Theory',
    faculty: '',
    delivered: 30,
    attended: 25,
    dutyLeave: 0,
    medicalLeave: 0,
    lectureDurationMode: 1,
    credits: 4,
    room: ''
  });

  const subjects = student?.attendance || [];

  // Toggle 1x / 2x duration mode for a subject
  const toggleDurationMode = (subjectId) => {
    setStudent(prev => ({
      ...prev,
      attendance: prev.attendance.map(sub => {
        if (sub.id === subjectId) {
          const newMode = sub.lectureDurationMode === 2 ? 1 : 2;
          return { ...sub, lectureDurationMode: newMode };
        }
        return sub;
      })
    }));
  };

  // Global toggle all to 1x or 2x
  const setAllDurationMode = (mode) => {
    setStudent(prev => ({
      ...prev,
      attendance: prev.attendance.map(sub => ({ ...sub, lectureDurationMode: mode }))
    }));
  };

  // Add subject
  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSub.name || !newSub.code) return;
    const added = {
      ...newSub,
      id: 'sub_' + Date.now(),
      delivered: Number(newSub.delivered),
      attended: Number(newSub.attended),
      dutyLeave: Number(newSub.dutyLeave),
      medicalLeave: Number(newSub.medicalLeave),
      credits: Number(newSub.credits)
    };
    setStudent(prev => ({
      ...prev,
      attendance: [...prev.attendance, added]
    }));
    setIsAddModalOpen(false);
    setNewSub({
      code: '',
      name: '',
      type: 'Lecture / Theory',
      faculty: '',
      delivered: 30,
      attended: 25,
      dutyLeave: 0,
      medicalLeave: 0,
      lectureDurationMode: 1,
      credits: 4,
      room: ''
    });
  };

  // Filtered list
  const filteredSubjects = subjects.filter(sub => {
    const calc = calculateSubjectAttendance(sub, targetPercentage);
    const matchesSearch = sub.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          sub.code.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filter === 'safe') return calc.percentage >= targetPercentage;
    if (filter === 'critical') return calc.percentage < targetPercentage;
    if (filter === 'lab') return sub.type.toLowerCase().includes('lab') || sub.type.toLowerCase().includes('practical');
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Deck */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700">
                Live Chalkpad Attendance
              </span>
              <span className="text-xs text-slate-500 font-medium">Semester {student?.profile?.currentSemester || 3}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Subject Attendance & Bunk Intelligence
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Reflects CUIET Chalkpad rules (50m 1x lectures & 100m 2x block labs with approved institutional leave counts)
            </p>
          </div>

          {/* Quick Target Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-xs font-semibold text-slate-600">Target Criteria:</span>
              <div className="flex items-center gap-1">
                {[75, 80, 85].map(t => (
                  <button
                    key={t}
                    onClick={() => {
                      setTargetPercentage(t);
                      setStudent(prev => ({
                        ...prev,
                        profile: { ...prev.profile, attendanceThresholdTarget: t }
                      }));
                    }}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                      targetPercentage === t
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t}%
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Subject</span>
            </button>
          </div>
        </div>

        {/* 3 Metric Summary Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-semibold uppercase">Aggregate Attendance</span>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {overallAttendance.overallPercentage}%
              </div>
              <span className="text-xs text-slate-500">
                {overallAttendance.totalAttended} / {overallAttendance.totalDelivered} lectures
              </span>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
              overallAttendance.overallPercentage >= targetPercentage 
                ? 'bg-emerald-100 text-emerald-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {overallAttendance.overallPercentage >= targetPercentage ? '✓' : '!'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-semibold uppercase">Total Safe Bunks Available</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                {overallAttendance.overallBunkable} Classes
              </div>
              <span className="text-xs text-slate-500">
                Above {targetPercentage}% threshold
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
              😎
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-500 font-semibold uppercase">Institutional Leaves</span>
              <div className="text-2xl font-black text-blue-600 mt-1">
                {overallAttendance.totalDutyLeaves} Leaves
              </div>
              <span className="text-xs text-slate-500">
                Approved duty / medical counted
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
              📜
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-200/60 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
          {[
            { id: 'all', label: `All Subjects (${subjects.length})` },
            { id: 'safe', label: `Safe ≥${targetPercentage}%` },
            { id: 'critical', label: `Critical <${targetPercentage}%` },
            { id: 'lab', label: `Labs / Practicals` },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                filter === f.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search Input & Global Lecture Mode */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search code or subject..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div className="hidden md:flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-white px-2.5 py-1.5 rounded-xl border border-slate-200">
            <span>All Mode:</span>
            <button 
              onClick={() => setAllDurationMode(1)}
              className="px-1.5 py-0.5 rounded hover:bg-slate-100 text-slate-700 font-bold"
            >
              1x
            </button>
            <span>/</span>
            <button 
              onClick={() => setAllDurationMode(2)}
              className="px-1.5 py-0.5 rounded hover:bg-slate-100 text-slate-700 font-bold"
            >
              2x
            </button>
          </div>
        </div>
      </div>

      {/* Master Grid Table (Chalkpad Style) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white uppercase text-[11px] font-bold tracking-wider">
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-3">Type / Faculty</th>
                <th className="py-3.5 px-2 text-center" title="Lecture mode: 1x (50m standard) or 2x (100m block)">
                  Mode
                </th>
                <th className="py-3.5 px-3 text-center">Delivered</th>
                <th className="py-3.5 px-3 text-center">Attended</th>
                <th className="py-3.5 px-2 text-center" title="Approved Duty Leaves">DL</th>
                <th className="py-3.5 px-4 text-center">Percentage</th>
                <th className="py-3.5 px-4 text-center">Status & Guidance ({targetPercentage}%)</th>
                <th className="py-3.5 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan="9" className="text-center py-12 text-slate-400">
                    No subjects match your filter or search query.
                  </td>
                </tr>
              ) : (
                filteredSubjects.map((sub, idx) => {
                  const calc = calculateSubjectAttendance(sub, targetPercentage);
                  const isSafe = calc.percentage >= targetPercentage;

                  return (
                    <tr 
                      key={sub.id} 
                      className={`hover:bg-slate-50/80 transition-colors ${
                        !isSafe ? 'bg-red-50/30' : idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'
                      }`}
                    >
                      {/* Subject Name & Code */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                            {sub.code}
                          </span>
                          <div>
                            <p className="font-bold text-slate-900 text-xs sm:text-sm">
                              {sub.name}
                            </p>
                            <span className="text-[11px] text-slate-400">
                              {sub.credits} Credits {sub.room && `• Room ${sub.room}`}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Type & Faculty */}
                      <td className="py-3.5 px-3">
                        <p className="text-slate-800 font-semibold">{sub.faculty || 'Faculty Assigned'}</p>
                        <span className="text-[11px] text-slate-500">{sub.type}</span>
                      </td>

                      {/* Lecture Duration Mode Toggle */}
                      <td className="py-3.5 px-2 text-center">
                        <button
                          onClick={() => toggleDurationMode(sub.id)}
                          className={`px-2 py-1 rounded-md text-[11px] font-black transition-all border ${
                            sub.lectureDurationMode === 2
                              ? 'bg-purple-100 text-purple-700 border-purple-300'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                          title="Click to toggle between 1x (50m) and 2x (100m block)"
                        >
                          {sub.lectureDurationMode}x
                        </button>
                      </td>

                      {/* Delivered */}
                      <td className="py-3.5 px-3 text-center font-bold text-slate-800">
                        {sub.delivered}
                      </td>

                      {/* Attended */}
                      <td className="py-3.5 px-3 text-center font-bold text-slate-900">
                        {sub.attended}
                      </td>

                      {/* Duty Leave */}
                      <td className="py-3.5 px-2 text-center font-semibold text-blue-600">
                        {sub.dutyLeave || 0}
                      </td>

                      {/* Percentage Bar & Number */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`text-sm font-black ${
                            calc.percentage >= 80 
                              ? 'text-emerald-600' 
                              : calc.percentage >= targetPercentage 
                              ? 'text-amber-600' 
                              : 'text-red-600'
                          }`}>
                            {calc.percentage}%
                          </span>
                          <div className="w-24 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                calc.percentage >= 80 
                                  ? 'bg-emerald-500' 
                                  : calc.percentage >= targetPercentage 
                                  ? 'bg-amber-500' 
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${Math.min(100, calc.percentage)}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      {/* Status & Guidance */}
                      <td className="py-3.5 px-4 text-center">
                        {isSafe ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <span>😎</span>
                            <span>
                              {calc.bunkable > 0 
                                ? `Bunk ${calc.bunkable} safely` 
                                : `At limit (${calc.percentage}%)`}
                            </span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 animate-pulse">
                            <span>🚨</span>
                            <span>Attend {calc.classesNeeded} to recover</span>
                          </div>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-3 text-center">
                        <button
                          onClick={() => {
                            if (setSelectedSubjectForCalc) {
                              setSelectedSubjectForCalc(sub.id);
                            }
                            setActiveTab('calculator');
                          }}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-600 transition"
                          title="Open in Attendance Calculator"
                        >
                          <Calculator className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Subject Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Plus className="w-5 h-5 text-red-600" />
                Add New Enrolled Subject
              </h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubject} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Code</label>
                  <input
                    type="text"
                    placeholder="e.g. CS1209"
                    required
                    value={newSub.code}
                    onChange={e => setNewSub({ ...newSub, code: e.target.value.toUpperCase() })}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Credits</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={newSub.credits}
                    onChange={e => setNewSub({ ...newSub, credits: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Cloud Computing & DevOps"
                  required
                  value={newSub.name}
                  onChange={e => setNewSub({ ...newSub, name: e.target.value })}
                  className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={newSub.type}
                    onChange={e => setNewSub({ ...newSub, type: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value="Lecture / Theory">Lecture / Theory</option>
                    <option value="Practical / Lab">Practical / Lab</option>
                    <option value="Tutorial">Tutorial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mode</label>
                  <select
                    value={newSub.lectureDurationMode}
                    onChange={e => setNewSub({ ...newSub, lectureDurationMode: Number(e.target.value) })}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                  >
                    <option value={1}>1x (50 min single)</option>
                    <option value={2}>2x (100 min block)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Delivered</label>
                  <input
                    type="number"
                    min="1"
                    value={newSub.delivered}
                    onChange={e => setNewSub({ ...newSub, delivered: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Attended</label>
                  <input
                    type="number"
                    min="0"
                    value={newSub.attended}
                    onChange={e => setNewSub({ ...newSub, attended: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Duty Leave</label>
                  <input
                    type="number"
                    min="0"
                    value={newSub.dutyLeave}
                    onChange={e => setNewSub({ ...newSub, dutyLeave: e.target.value })}
                    className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

