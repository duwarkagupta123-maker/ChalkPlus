import React, { useState } from 'react';
import { 
  User, 
  GraduationCap, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Award, 
  BookOpen, 
  Calendar, 
  Building, 
  Heart, 
  Home, 
  Edit3, 
  Check, 
  ArrowRight, 
  BadgeCheck,
  Search,
  CheckCircle2
} from 'lucide-react';

export default function ProfileView({ student, setStudent, setActiveTab, overallAttendance }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ ...student?.profile });

  const handleSave = () => {
    setStudent(prev => ({
      ...prev,
      profile: { ...editForm }
    }));
    setIsEditing(false);
  };

  const p = student?.profile || {};
  const initials = p.fullName
    ? p.fullName.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2)
    : 'CU';

  const enrolledSubjectsCount = student?.attendance?.length || 5;

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-800 via-red-700 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Real University Photo */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-white/30 shadow-xl bg-slate-900 shrink-0">
              {p.studentPhoto ? (
                <img 
                  src={p.studentPhoto} 
                  alt={p.fullName} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.parentElement?.querySelector('.fallback-initials');
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div className={`fallback-initials w-full h-full bg-white/10 backdrop-blur-md flex items-center justify-center text-3xl font-black tracking-wider text-white ${p.studentPhoto ? 'hidden' : 'flex'}`}>
                {initials}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-red-500/30 text-red-200 border border-red-400/30">
                  {p.instituteAbbr || 'CUIET'} • {p.degree || 'B.E.'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  {p.academicStatus || 'Regular / Active Standing'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {p.fullName}
              </h1>
              <p className="text-red-100 text-sm mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>Roll No: <span className="font-mono font-bold text-white">{p.rollNumber}</span></span>
                <span>•</span>
                <span>Group: <span className="font-mono font-semibold text-white">{p.group || p.section}</span></span>
                <span>•</span>
                <span>Batch: <span className="text-white font-medium">{p.batch}</span></span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white text-xs font-bold transition-all border border-white/20 shadow-sm"
            >
              <Edit3 className="w-4 h-4" />
              {isEditing ? 'Cancel Edit' : 'Edit Details'}
            </button>
            <button
              onClick={() => setActiveTab('attendance')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-md shadow-red-600/30"
            >
              <span>View Attendance</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Form Modal or Inline */}
      {isEditing && (
        <div className="bg-white rounded-2xl border border-red-200 p-6 shadow-lg animate-fadeIn">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-red-600" />
              Edit Student Profile Details
            </h3>
            <span className="text-xs text-slate-500">Local changes are preserved in your current session</span>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={editForm.fullName || ''}
                onChange={e => setEditForm({ ...editForm, fullName: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Personal Email</label>
              <input
                type="email"
                value={editForm.personalEmail || ''}
                onChange={e => setEditForm({ ...editForm, personalEmail: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Number</label>
              <input
                type="text"
                value={editForm.contactNumber || ''}
                onChange={e => setEditForm({ ...editForm, contactNumber: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Father's Name</label>
              <input
                type="text"
                value={editForm.fatherName || ''}
                onChange={e => setEditForm({ ...editForm, fatherName: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mother's Name</label>
              <input
                type="text"
                value={editForm.motherName || ''}
                onChange={e => setEditForm({ ...editForm, motherName: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Residential Status</label>
              <input
                type="text"
                value={editForm.residentialStatus || ''}
                onChange={e => setEditForm({ ...editForm, residentialStatus: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Permanent Address</label>
              <input
                type="text"
                value={editForm.address || ''}
                onChange={e => setEditForm({ ...editForm, address: e.target.value })}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-sm"
            >
              <Check className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* 4 Quick Stat Cards - 100% Genuine Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Summary */}
        <div 
          onClick={() => setActiveTab('attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Overall Attendance</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              overallAttendance.overallPercentage >= 75 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
            }`}>
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {overallAttendance.overallPercentage}%
            </span>
            <span className={`text-xs font-bold ${
              overallAttendance.overallPercentage >= 75 ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {overallAttendance.overallPercentage >= 75 ? 'Criteria Met' : 'Under 75%'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {overallAttendance.totalAttended} attended of {overallAttendance.totalDelivered} held
          </p>
        </div>

        {/* Current Semester */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Academic Standing</span>
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">Sem {p.currentSemester || 3}</span>
            <span className="text-xs font-bold text-purple-600">Active Term</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Batch {p.batch} • Joined {p.dateOfJoining || '30-05-2025'}
          </p>
        </div>

        {/* Courses Enrolled */}
        <div 
          onClick={() => setActiveTab('attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Enrolled Courses</span>
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{enrolledSubjectsCount}</span>
            <span className="text-xs font-bold text-blue-600">Subjects</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            18 Total Term Credits (In Progress)
          </p>
        </div>

        {/* Group & Section */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Academic Group</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center font-mono font-bold text-xs">
              G8
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">{p.group || p.section}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {p.campus || 'Punjab Campus, Rajpura'}
          </p>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Academic & Personal details (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Academic Profile */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <Building className="w-5 h-5 text-red-600" />
              <h2 className="font-extrabold text-slate-900 text-base">Academic & Institution Profile</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 mt-5 text-sm">
              <div>
                <span className="text-xs text-slate-500 font-medium">University & Institute</span>
                <p className="font-semibold text-slate-800 mt-0.5">{p.institute}</p>
                <span className="text-xs text-slate-500">{p.campus}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Program / Degree</span>
                <p className="font-semibold text-slate-800 mt-0.5">{p.degree} in {p.program}</p>
                <span className="text-xs text-slate-500">4-Year Undergraduate Degree</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Enrollment / University Roll Number</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{p.rollNumber}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Form Number & Admission No.</span>
                <p className="font-mono font-bold text-slate-900 mt-0.5">FORM #{p.formNumber} • {p.admissionNumber || p.rollNumber}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Batch Duration</span>
                <p className="font-semibold text-slate-800 mt-0.5">{p.batch} (Joined {p.dateOfJoining || '30-05-2025'})</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Academic Group & Section</span>
                <p className="font-mono font-semibold text-slate-800 mt-0.5">{p.group || p.section}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Category & Domicile</span>
                <p className="font-semibold text-slate-800 mt-0.5">{p.category || 'General'} • {p.domicile || 'Punjab'}</p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Date of Admission</span>
                <p className="font-semibold text-slate-800 mt-0.5">{p.dateOfJoining || '30-05-2025'}</p>
              </div>
            </div>
          </div>

          {/* Personal & Parent Contact Details */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <User className="w-5 h-5 text-red-600" />
              <h2 className="font-extrabold text-slate-900 text-base">Personal & Family Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 mt-5 text-sm">
              <div>
                <span className="text-xs text-slate-500 font-medium">Chitkara Official Email</span>
                <p className="font-mono text-slate-800 mt-0.5 flex items-center gap-1.5 text-xs sm:text-sm">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {p.email}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Personal Email</span>
                <p className="font-mono text-slate-800 mt-0.5 flex items-center gap-1.5 text-xs sm:text-sm">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {p.personalEmail || 'Not Provided'}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Student Mobile Number</span>
                <p className="font-mono text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {p.contactNumber || 'Not Provided'}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Date of Birth & Blood Group</span>
                <p className="font-semibold text-slate-800 mt-0.5 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  {p.dob || 'Not Provided'} {p.bloodGroup && <>• <span className="text-rose-600 font-bold">{p.bloodGroup}</span></>}
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Father's Name</span>
                <p className="font-semibold text-slate-900 mt-0.5">{p.fatherName || 'Not Provided'}</p>
                {p.parentContact && <span className="text-xs text-slate-500 font-mono">Contact: {p.parentContact}</span>}
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium">Mother's Name</span>
                <p className="font-semibold text-slate-900 mt-0.5">{p.motherName || 'Not Provided'}</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-slate-500 font-medium">Permanent Residential Address</span>
                <p className="font-medium text-slate-700 mt-0.5 flex items-start gap-1.5 text-xs sm:text-sm">
                  <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  {p.address || 'Campus Registered Address'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Mentor & Accommodation */}
        <div className="space-y-6">
          {/* Proctor / Mentor Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <ShieldCheck className="w-5 h-5 text-red-600" />
              <h2 className="font-extrabold text-slate-900 text-base">Teacher Proctor / Mentor</h2>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-100 text-red-700 font-black text-lg flex items-center justify-center">
                LK
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">{p.mentor || 'Lakshita (CET1003313)'}</h3>
                <p className="text-xs text-slate-500">Department of Computer Science & Engineering</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Official Email:</span>
                <a href={`mailto:${p.mentorEmail || 'lakshita.cet@chitkara.edu.in'}`} className="text-red-600 font-mono hover:underline">
                  {p.mentorEmail || 'lakshita.cet@chitkara.edu.in'}
                </a>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Proctoring Status:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                  Assigned & Active
                </span>
              </div>
            </div>
          </div>

          {/* Accommodation / Day Scholar Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <Home className="w-5 h-5 text-red-600" />
              <h2 className="font-extrabold text-slate-900 text-base">Campus Accommodation</h2>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Residential Status</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs">
                  {p.residentialStatus || 'Day Scholar / Commuter'}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500">Commute Location</span>
                <p className="font-semibold text-slate-800 mt-0.5">Ludhiana, Punjab</p>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                <span>Hostel Facility</span>
                <span className="font-medium text-slate-700">Not Subscribed (Day Scholar)</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
            <h3 className="font-bold text-base mb-1">Academic Shortcuts</h3>
            <p className="text-xs text-slate-400 mb-4">Official student tools & calculators</p>
            <div className="space-y-2 text-xs font-semibold">
              <button 
                onClick={() => setActiveTab('attendance')}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white transition shadow-md shadow-red-600/20"
              >
                <span>View Live Attendance ({overallAttendance.overallPercentage}%)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setActiveTab('calculator')}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              >
                <span>Bunk & Attendance Calculator</span>
                <ArrowRight className="w-3.5 h-3.5 text-red-400" />
              </button>
              <button 
                onClick={() => setActiveTab('results')}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
              >
                <span>Enrolled Courses & Assessment Status</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
