import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  Award, 
  GraduationCap, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  User, 
  Calendar,
  FileText
} from 'lucide-react';

export default function CoursesPage() {
  const { studentData } = useAuth();
  const p = studentData?.profile || {};
  const courses = studentData?.courses || [];

  const totalCredits = courses.reduce((sum, c) => sum + (c.credits || 0), 0);
  const universalCount = courses.filter(c => c.type === 'Universal').length;
  const practicalCount = courses.filter(c => c.type === 'Practical').length;
  const theoryCount = courses.filter(c => c.type === 'Theory').length;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-slate-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-200 border border-red-400/30 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-red-300" />
                Academic Curriculum
              </span>
              <span className="text-xs text-slate-300 font-mono">
                Semester {p.currentSemester || 3} • {p.group || 'U25AIML-G8'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Enrolled Courses & Credits
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Official course registration catalogue. Total {totalCredits} academic credits registered for {p.degree || 'B.E. (CSE - AI&ML)'}.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/15 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-300 font-semibold uppercase tracking-wider">
                Total Term Credits
              </div>
              <div className="text-lg font-black text-white">
                {totalCredits} Credits
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Enrolled Subjects</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{courses.length}</span>
            <span className="text-xs font-bold text-red-600">Active</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Full-time load</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Universal Subjects</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-600">{universalCount}</span>
            <span className="text-xs font-bold text-slate-600">Core</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Theory + Practical integrated</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Practical Labs</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">{practicalCount}</span>
            <span className="text-xs font-bold text-slate-600">Laboratory</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Front End Engineering-II</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Theory Subjects</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">{theoryCount}</span>
            <span className="text-xs font-bold text-slate-600">Lecture</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Cyber Security</p>
        </div>
      </div>

      {/* Courses Grid */}
      {courses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
          <BookOpen className="w-10 h-10 mx-auto mb-3 text-slate-300" />
          <h3 className="font-bold text-slate-700 text-base">No Enrolled Courses Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No course registrations found for the active semester. Log in to your university portal to load registered subjects.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => {
            const isLab = course.type === 'Practical';
            const isUniversal = course.type === 'Universal';

            return (
              <div
                key={course.code}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-slate-900 text-white">
                      {course.code}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isLab 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                        : isUniversal 
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {course.type}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                    {course.name}
                  </h3>

                  <p className="text-xs text-slate-500">
                    Specialization: <strong className="text-slate-700">{course.specialization}</strong>
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 font-mono font-bold text-slate-600">
                    <span>Group: {course.group}</span>
                  </div>

                  <div className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-extrabold font-mono border border-red-200">
                    {course.credits} Credits
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

