import React, { useState } from 'react';
import { 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  BookOpen, 
  Star, 
  FileText, 
  Calculator, 
  AlertCircle,
  Clock,
  Sparkles,
  Info,
  ShieldCheck,
  Check,
  ClipboardList,
  GraduationCap
} from 'lucide-react';

export default function ResultView({ student }) {
  const p = student?.profile || {};
  const attendanceList = student?.attendance || [];
  const [activeResultTab, setActiveResultTab] = useState('sessional'); // 'sessional' (STs & Viva) or 'final' (Final Grades)
  const [targetSgpa, setTargetSgpa] = useState(8.5);

  // Real registered courses for Semester 3
  const registeredSubjects = student?.courses?.length > 0 
    ? student.courses 
    : (attendanceList.length > 0 ? attendanceList : [
        { code: '24CSE0209', name: 'Database Management System', faculty: 'Harsh Bansal', type: 'Universal', credits: 3 },
        { code: '24UNI0124', name: 'Cyber Security', faculty: 'Faculty Assigned', type: 'Theory', credits: 3 },
        { code: '25CSE0202', name: 'Programming in Java', faculty: 'Sumit Mohan', type: 'Universal', credits: 4 },
        { code: '25CSE0203', name: 'Front End Engineering-II', faculty: 'Yogendra Sharma', type: 'Practical', credits: 3 },
        { code: '25CSE0204', name: 'Object Oriented Programming', faculty: 'Sumit Mohan', type: 'Universal', credits: 4 },
        { code: '25CAI0201', name: 'Statistics and Data Engineering', faculty: 'Paras Maurya, SARAVJEET SINGH', type: 'Universal', credits: 3 },
      ]);

  const totalTermCredits = registeredSubjects.reduce((acc, sub) => acc + (sub.credits || 4), 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-red-800 via-slate-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400" />
                Chitkara University Academic Evaluation
              </span>
              <span className="text-xs text-slate-300 font-medium font-mono">
                {p.rollNumber ? `Roll No: ${p.rollNumber} • ` : ''}{p.group || 'Registered Group'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Academic Results & Grade Sheet
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Official university marksheet portal separated into Sessional Evaluations (STs & Viva) and Final End-Term Grades.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/15">
            <div>
              <span className="text-xs text-slate-300 block font-medium">Study Period</span>
              <div className="text-2xl font-black text-white">
                Semester {p.currentSemester || 3}
              </div>
            </div>
            <div className="h-10 w-px bg-white/20"></div>
            <div>
              <span className="text-xs text-slate-300 block font-medium">Credit Load</span>
              <div className="text-2xl font-black text-amber-400">
                {totalTermCredits} Credits
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two Result Sections Tabs Toggle */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            onClick={() => setActiveResultTab('sessional')}
            className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              activeResultTab === 'sessional'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>1. Sessional Tests & Practical Viva Marks</span>
          </button>

          <button
            onClick={() => setActiveResultTab('final')}
            className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              activeResultTab === 'final'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>2. Final University Grades & Transcripts</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: SESSIONAL TESTS, VIVA & INTERNAL CONTINUOUS MARKS */}
      {activeResultTab === 'sessional' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Status notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 shadow-sm flex items-start gap-3.5">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <h3 className="font-bold text-sm text-amber-950 mb-0.5">
                Semester 3 Sessional Assessment & Practical Vivas Active
              </h3>
              <p>
                Continuous assessment tests (ST-1, ST-2), internal laboratory vivas, and assignment evaluations for <strong>Semester 3 ({p.batch || 'Batch 2025 - 2029'})</strong> are held in-session during November 2026. Marks are updated by faculty proctors on the university portal as evaluations conclude.
              </p>
            </div>
          </div>

          {/* Sessional Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-red-600" />
                  <span>Sessional Tests (ST-1, ST-2) & Practical Viva Evaluation</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Enrolled Subjects for Group <strong className="text-slate-800">{p.group || 'U25AIML-G8'}</strong> • Theory & Practical Marks Breakdown
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 self-start sm:self-center">
                Current Term (In Progress)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white uppercase text-[11px] font-bold tracking-wider">
                    <th className="py-3.5 px-4">Subject & Faculty</th>
                    <th className="py-3.5 px-3 text-center">Type</th>
                    <th className="py-3.5 px-3 text-center" title="Sessional Test 1">ST-1 (30)</th>
                    <th className="py-3.5 px-3 text-center" title="Sessional Test 2">ST-2 (30)</th>
                    <th className="py-3.5 px-3 text-center" title="Lab Viva & Performance">Practical Viva (40)</th>
                    <th className="py-3.5 px-3 text-center" title="Continuous Assignments & Quizzes">Assignments (30)</th>
                    <th className="py-3.5 px-4 text-center">Evaluation Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {registeredSubjects.map((sub, idx) => {
                    const isLab = sub.type?.includes('Lab') || sub.type?.includes('Practical');
                    return (
                      <tr key={sub.code || idx} className={`hover:bg-slate-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                                {sub.code}
                              </span>
                              <span className="font-bold text-slate-900 text-xs sm:text-sm">
                                {sub.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 mt-0.5">
                              Faculty: {sub.faculty || 'Faculty Assigned'}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                            isLab ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}>
                            {isLab ? 'Lab' : 'Theory'}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-700">
                          {isLab ? (
                            <span className="text-slate-400">N/A</span>
                          ) : sub.st1?.obtained !== null && sub.st1?.obtained !== undefined ? (
                            <span className="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              {sub.st1.obtained} / {sub.st1.max || 30}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                              {sub.st1?.label || 'In Review'}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-700">
                          {isLab ? (
                            <span className="text-slate-400">N/A</span>
                          ) : sub.st2?.obtained !== null && sub.st2?.obtained !== undefined ? (
                            <span className="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              {sub.st2.obtained} / {sub.st2.max || 30}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[11px]">
                              {sub.st2?.label || 'CAT-II Nov 2026'}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-700">
                          {isLab ? (
                            sub.viva?.obtained !== null && sub.viva?.obtained !== undefined ? (
                              <span className="px-2 py-0.5 rounded font-bold bg-blue-100 text-blue-800 border border-blue-200">
                                {sub.viva.obtained} / {sub.viva.max || 40}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[11px]">
                                {sub.viva?.label || 'In Progress'}
                              </span>
                            )
                          ) : (
                            <span className="text-slate-400">Theory</span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-700">
                          {sub.assignments?.obtained !== null && sub.assignments?.obtained !== undefined ? (
                            <span className="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                              {sub.assignments.obtained} / {sub.assignments.max || 30}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                              {sub.assignments?.label || 'Continuous'}
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            {sub.status || 'Active Session'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: FINAL UNIVERSITY GRADES & TRANSCRIPTS */}
      {activeResultTab === 'final' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Status notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 shadow-sm flex items-start gap-3.5">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-900 leading-relaxed">
              <h3 className="font-bold text-sm text-blue-950 mb-0.5">
                Official University End-Term Grades Notice
              </h3>
              <p>
                Final letter grades (O, A+, A, B+, B), grade point averages (SGPA / CGPA), and official degree transcripts for Semester 3 are declared and certified by the <strong>Controller of Examinations</strong> at the conclusion of the academic term following End-Term examinations.
              </p>
            </div>
          </div>

          {/* Final Grades Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-red-600" />
                  <span>Semester 3 Final Grade Sheet & Credit Registrations</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Program: <strong className="text-slate-800">{p.program || 'B.E. Computer Science & Engineering (AIML)'}</strong> • 18 Total Registered Credits
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 self-start sm:self-center">
                End-Term Declaration Pending
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white uppercase text-[11px] font-bold tracking-wider">
                    <th className="py-3.5 px-4">Subject Code</th>
                    <th className="py-3.5 px-4">Course Title</th>
                    <th className="py-3.5 px-3 text-center">Credits</th>
                    <th className="py-3.5 px-4 text-center">End-Term Exam</th>
                    <th className="py-3.5 px-4 text-center">Final Grade</th>
                    <th className="py-3.5 px-3 text-center">Grade Point</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {registeredSubjects.map((sub, idx) => (
                    <tr key={sub.code || idx} className={`hover:bg-slate-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                          {sub.code}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900 text-xs sm:text-sm">
                        {sub.name}
                      </td>

                      <td className="py-3.5 px-3 text-center font-bold text-slate-900">
                        {sub.credits || 4}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="text-slate-500 font-medium">Upcoming / Scheduled</span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          Awaiting Term End
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-center font-bold text-slate-400">
                        --
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 font-bold text-slate-900 border-t border-slate-200">
                    <td colSpan={2} className="py-3.5 px-4 text-right">Total Registered Credits:</td>
                    <td className="py-3.5 px-3 text-center text-red-600 font-black">{totalTermCredits}</td>
                    <td colSpan={3} className="py-3.5 px-4 text-slate-500 font-normal">
                      Final SGPA published upon end-term examination completion
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Target SGPA Goal Calculator */}
          <div className="bg-gradient-to-br from-slate-900 to-red-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl">
            <div className="flex items-center gap-2 mb-3">
              <Calculator className="w-5 h-5 text-red-400" />
              <h3 className="font-bold text-lg">Semester 3 Target SGPA Planner</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-6 max-w-2xl">
              Set your target SGPA for Semester 3 to view the required grade combination across your 18 course credits.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <div className="flex justify-between items-baseline text-xs font-semibold">
                  <span className="text-slate-300">Target SGPA:</span>
                  <span className="text-3xl font-black text-amber-400">{targetSgpa.toFixed(1)} <span className="text-xs text-slate-300">/ 10.0</span></span>
                </div>
                <input
                  type="range"
                  min="7.0"
                  max="10.0"
                  step="0.1"
                  value={targetSgpa}
                  onChange={e => setTargetSgpa(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>7.0 (Good)</span>
                  <span>8.5 (Very Good)</span>
                  <span>10.0 (Outstanding)</span>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-xl p-5 border border-white/10 space-y-2">
                <span className="text-xs text-slate-300 font-semibold block">Required Grade Target:</span>
                <div className="text-xs text-slate-200 space-y-1.5 pt-1">
                  {targetSgpa >= 9.0 ? (
                    <div className="flex items-center gap-2 text-amber-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>Aim for 'O' (10) and 'A+' (9) across all 5 subjects in both theory and lab evaluations.</span>
                    </div>
                  ) : targetSgpa >= 8.0 ? (
                    <div className="flex items-center gap-2 text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span>Aim for 'A+' (9) and 'A' (8) across your 4-credit courses.</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-blue-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-400" />
                      <span>Maintain consistent 'B+' (7) and 'A' (8) grades.</span>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-400 pt-2 border-t border-white/10">
                    Calculated on {totalTermCredits} credits: 16 theory credits + 2 practical lab credits.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
