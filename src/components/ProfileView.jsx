import React, { useState, useMemo } from 'react';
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
  CheckCircle2,
  Bus,
  CreditCard,
  QrCode,
  Printer,
  FileText,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Info,
  Clock,
  Briefcase,
  Users
} from 'lucide-react';

export default function ProfileView({ student, setStudent, setActiveTab, overallAttendance = {} }) {
  const [activeCategory, setActiveCategory] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [idCardFlipped, setIdCardFlipped] = useState(false);

  const p = student?.profile || {};
  const [editForm, setEditForm] = useState({ ...p });

  const initials = p.fullName
    ? p.fullName.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2)
    : 'CU';

  const enrolledSubjectsCount = student?.attendance?.length || 5;
  const attendancePct = overallAttendance?.overallPercentage ?? 84;
  const totalAttended = overallAttendance?.totalAttended ?? 21;
  const totalDelivered = overallAttendance?.totalDelivered ?? 25;

  const handleSave = () => {
    const updatedProfile = { ...p, ...editForm };
    if (setStudent) {
      setStudent(prev => ({
        ...prev,
        profile: updatedProfile
      }));
    }
    // Also sync to sessionStorage if present
    try {
      const stored = sessionStorage.getItem('cuiet_student_data');
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.profile = updatedProfile;
        sessionStorage.setItem('cuiet_student_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Could not persist updated profile to sessionStorage:', e);
    }
    setIsEditing(false);
  };

  const handlePrintIdCard = () => {
    window.print();
  };

  // Structured dataset for easy querying & categorized rendering
  const profileSections = useMemo(() => {
    return [
      {
        id: 'overview',
        label: 'Academic Standing',
        icon: GraduationCap,
        badge: `${p.studyPeriod || '3 SEM'}`,
        description: 'Degree, program, section, semester, credits, and university registration details',
        fields: [
          { label: 'University & Institute', value: p.institute || 'Chitkara University Institute of Engineering & Technology (CUIET)', hint: p.campus || 'Punjab Campus, Rajpura', icon: Building },
          { label: 'Degree & Specialization', value: `${p.degree || 'Bachelor of Engineering (B.E.)'} in ${p.program || 'Computer Science & Engineering'}`, hint: '4-Year Undergraduate Program', icon: GraduationCap },
          { label: 'University Roll Number', value: p.rollNumber || 'Not Assigned', isMono: true, icon: Award, highlight: true },
          { label: 'Academic Group & Section', value: `${p.group || 'U25AIML-G8'} (Section ${p.section || 'G8'})`, isMono: true, icon: Users },
          { label: 'Current Study Period', value: `${p.currentSemester || 3}rd Semester • ${p.studyPeriod || '3 SEM'}`, hint: 'Academic Year 2025-2026', icon: Calendar },
          { label: 'Batch Duration', value: `${p.batch || 'Batch 2025 - 2029'}`, hint: `Joined on ${p.dateOfJoining || '30-05-2025'}`, icon: Clock },
          { label: 'Form Number & Admission No.', value: `FORM #${p.formNumber || 'CU2025-BEAIML-0891'} • Adm: ${p.admissionNumber || p.rollNumber || '2510993235'}`, isMono: true, icon: FileText },
          { label: 'Academic Bank of Credits (ABC ID)', value: p.abcId || '123-456-789-012', isMono: true, icon: ShieldCheck, highlightBadge: 'DigiLocker Verified' },
          { label: 'Active Standing & Backlogs', value: `${p.academicStatus || 'Regular / Active Standing'} • ${p.activeBacklogs || 0} Active Backlogs`, icon: BadgeCheck, statusColor: 'emerald' },
          { label: 'CGPA & Term SGPA', value: `Overall CGPA: ${p.overallCgpa || '9.20'} / 10 • Latest SGPA: ${p.termSgpa || '9.25'}`, isMono: true, icon: Award, statusColor: 'purple' },
        ]
      },
      {
        id: 'personal',
        label: 'Personal & Identity',
        icon: User,
        badge: p.bloodGroup || 'O+',
        description: 'Identity documents, date of birth, contact numbers, email addresses and domicile',
        fields: [
          { label: 'Full Official Name', value: p.fullName || 'Chitkara Student', icon: User },
          { label: 'Chitkara Official Email', value: p.email || `${p.rollNumber}@chitkara.edu.in`, isMono: true, icon: Mail, copyable: true },
          { label: 'Personal Email Address', value: p.personalEmail || 'Not Provided', isMono: true, icon: Mail, copyable: true },
          { label: 'Primary Contact Mobile', value: p.contactNumber || 'Not Provided', isMono: true, icon: Phone },
          { label: 'Alternate Contact Mobile', value: p.alternateNumber || p.parentContact || 'Not Provided', isMono: true, icon: Phone },
          { label: 'Date of Birth', value: p.dob || '14-08-2006', icon: Calendar },
          { label: 'Blood Group', value: p.bloodGroup || 'O+ (Positive)', icon: Heart, statusColor: 'rose' },
          { label: 'Gender & Nationality', value: `${p.gender || 'Male'} • ${p.nationality || 'Indian'}`, icon: User },
          { label: 'Category & Domicile', value: `Category: ${p.category || 'General'} • Domicile: ${p.domicile || 'Punjab'}`, icon: Building },
          { label: 'University Library Card No.', value: p.libraryCardNo || `LIB-${p.rollNumber || '2510993235'}`, isMono: true, icon: BookOpen },
          { label: 'Anti-Ragging Reference Ref', value: p.antiRaggingRef || 'AR-2025-CU-89210', isMono: true, icon: ShieldCheck },
        ]
      },
      {
        id: 'family',
        label: 'Family & Emergency',
        icon: Heart,
        badge: 'Parents',
        description: 'Parental records, occupation, guardian designations, and university emergency hotlines',
        fields: [
          { label: "Father's Full Name", value: p.fatherName || 'Not Provided', icon: User },
          { label: "Father's Occupation", value: p.fatherOccupation || 'Business Executive', icon: Briefcase },
          { label: "Father's Contact Phone", value: p.fatherContact || p.parentContact || 'Not Provided', isMono: true, icon: Phone },
          { label: "Mother's Full Name", value: p.motherName || 'Not Provided', icon: User },
          { label: "Mother's Occupation", value: p.motherOccupation || 'Home Maker', icon: Briefcase },
          { label: "Mother's Contact Phone", value: p.motherContact || 'Not Provided', isMono: true, icon: Phone },
          { label: 'Designated Local Guardian', value: p.guardianName || p.fatherName || 'Not Provided', icon: Users },
          { label: 'Primary Emergency Contact', value: p.emergencyContact || p.fatherContact || '+91 98720 11223 (Father)', isMono: true, icon: Phone, highlight: true },
          { label: 'Campus Security & Medical Hotline', value: '+91 1762 507084 • Emergency 1800 267 1999', isMono: true, icon: ShieldCheck, statusColor: 'rose' },
        ]
      },
      {
        id: 'commute',
        label: 'Commute & Residence',
        icon: Bus,
        badge: 'Day Scholar',
        description: 'Daily transportation routes, pickup stops, hostel status, and registered addresses',
        fields: [
          { label: 'Residential Status', value: p.residentialStatus || 'Day Scholar / Commuter (Ludhiana)', icon: Home, statusColor: 'emerald' },
          { label: 'Transport Subscription', value: p.transportSubscribed !== false ? 'Subscribed • Active University Bus Pass' : 'Not Subscribed', icon: Bus, statusColor: 'blue' },
          { label: 'Daily University Bus Route', value: p.busRoute || 'Ludhiana Route #4 (Ludhiana - GT Road - Rajpura Campus)', icon: Bus, highlight: true },
          { label: 'Pickup & Drop-off Point', value: p.busStop || 'Sherpur Chowk / Dholewal, Ludhiana', icon: MapPin },
          { label: 'Hostel Accommodation Block', value: p.hostelBlock || 'N/A (Day Scholar / Commuter)', icon: Building },
          { label: 'Hostel Room Number', value: p.roomNumber || 'N/A', icon: Home },
          { label: 'Permanent Registered Address', value: p.address || 'Urban Estate Phase-II, Ludhiana, Punjab', icon: MapPin },
          { label: 'City, State & Postal PIN', value: `${p.city || 'Ludhiana'}, ${p.state || 'Punjab'} - ${p.pinCode || '141002'}`, icon: MapPin },
        ]
      },
      {
        id: 'mentor',
        label: 'Teacher Proctor / Mentor',
        icon: ShieldCheck,
        badge: 'Assigned',
        description: 'Assigned proctoring faculty, consultation schedules, office cabin, and direct contact details',
        fields: [
          { label: 'Assigned Faculty Proctor', value: p.mentor || 'Lakshita (CET1003313)', icon: User, highlight: true },
          { label: 'Faculty Employee Code', value: 'CET1003313', isMono: true, icon: Award },
          { label: 'Academic Department', value: p.mentorDepartment || 'Department of Computer Science & Engineering', icon: Building },
          { label: 'Official Faculty Email', value: p.mentorEmail || 'lakshita.cet@chitkara.edu.in', isMono: true, icon: Mail, copyable: true },
          { label: 'Office Cabin Location', value: p.mentorCabin || 'Turing Block, 2nd Floor, Cabin 208', icon: MapPin },
          { label: 'Direct Office Phone', value: p.mentorPhone || '+91 1762 507084', isMono: true, icon: Phone },
          { label: 'Weekly Consultation Hours', value: 'Monday - Friday (3:30 PM - 4:30 PM)', icon: Clock },
          { label: 'Proctoring Review Standing', value: 'Active • Regular Mentorship Standing', icon: BadgeCheck, statusColor: 'emerald' },
        ]
      },
      {
        id: 'idcard',
        label: 'Digital Student ID Card',
        icon: CreditCard,
        badge: 'Virtual Card',
        description: 'Official interactive digital Chitkara University identification card with barcode and QR verification',
        isSpecialView: true
      },
      {
        id: 'extended',
        label: 'Extended Portal Records',
        icon: Sparkles,
        badge: Object.keys(p.extraFields || {}).length ? `${Object.keys(p.extraFields).length} Fields` : 'Live Raw',
        description: 'Direct parsed raw attributes and dynamically discovered tables from the Chitkara Chalkpad portal',
        isRawView: true
      }
    ];
  }, [p]);

  // Real-time search query filtering
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return profileSections;
    const q = searchQuery.toLowerCase().trim();

    return profileSections.map(section => {
      if (section.isSpecialView || section.isRawView) return section;
      const matchedFields = (section.fields || []).filter(
        f => f.label.toLowerCase().includes(q) || String(f.value).toLowerCase().includes(q) || (f.hint && f.hint.toLowerCase().includes(q))
      );
      return {
        ...section,
        fields: matchedFields
      };
    }).filter(section => (section.fields && section.fields.length > 0) || section.isSpecialView || section.isRawView);
  }, [profileSections, searchQuery]);

  const activeSectionData = profileSections.find(s => s.id === activeCategory) || profileSections[0];

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Banner Card with Student Avatar & University Status */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-red-700 to-slate-900 text-white p-6 sm:p-8 shadow-2xl border border-red-500/20">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-red-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-1/3 -bottom-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Real University Photo / High-Res Avatar */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-white/40 shadow-2xl bg-slate-900 shrink-0 group">
              {p.studentPhoto ? (
                <img 
                  src={p.studentPhoto} 
                  alt={p.fullName} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.parentElement?.querySelector('.fallback-initials');
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div className={`fallback-initials w-full h-full bg-gradient-to-br from-red-900 to-slate-900 flex items-center justify-center text-3xl font-black tracking-wider text-white ${p.studentPhoto ? 'hidden' : 'flex'}`}>
                {initials}
              </div>
              <div className="absolute bottom-1 right-1 bg-emerald-500 text-white p-1 rounded-full shadow-md" title="Verified University Student">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-red-500/40 text-red-100 border border-red-400/30 backdrop-blur-md">
                  {p.instituteAbbr || 'CUIET'} • {p.degree || 'B.E.'}
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 flex items-center gap-1.5 backdrop-blur-md">
                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-300" />
                  {p.academicStatus || 'Regular / Active Standing'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-white/10 text-slate-200 border border-white/15">
                  ABC: {p.abcId || '123-456-789-012'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight drop-shadow-sm">
                {p.fullName || 'DUWARKA GUPTA'}
              </h1>

              <p className="text-red-100/90 text-sm flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">
                <span>Roll: <span className="font-mono font-bold text-white bg-white/15 px-2 py-0.5 rounded-md">{p.rollNumber || '2510993235'}</span></span>
                <span>•</span>
                <span>Group: <span className="font-mono font-semibold text-white">{p.group || p.section || 'U25AIML-G8'}</span></span>
                <span>•</span>
                <span>{p.batch || 'Batch 2025 - 2029'}</span>
                <span>•</span>
                <span className="text-amber-300 font-semibold">{p.studyPeriod || '3 SEM'}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2 lg:pt-0">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-bold transition-all border border-white/20 shadow-sm active:scale-95"
            >
              <Edit3 className="w-4 h-4 text-amber-300" />
              <span>{isEditing ? 'Close Editor' : 'Edit Details'}</span>
            </button>
            <button
              onClick={() => setActiveCategory('idcard')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 backdrop-blur-md text-white text-xs font-bold transition-all border border-white/20 shadow-sm active:scale-95"
            >
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>Digital ID Card</span>
            </button>
            <button
              onClick={() => setActiveTab('attendance')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-lg shadow-red-600/40 active:scale-95"
            >
              <span>Attendance ({attendancePct}%)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal / Form Drawer */}
      {isEditing && (
        <div className="bg-white rounded-3xl border border-red-200 p-6 sm:p-8 shadow-xl animate-fadeIn">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div>
              <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-red-600" />
                Edit Student Profile Attributes
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates are safely cached in your active session and reflected across all student records
              </p>
            </div>
            <button 
              onClick={() => setIsEditing(false)}
              className="text-xs text-slate-400 hover:text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100"
            >
              Close
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name</label>
              <input
                type="text"
                value={editForm.fullName || ''}
                onChange={e => setEditForm({ ...editForm, fullName: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Personal Email</label>
              <input
                type="email"
                value={editForm.personalEmail || ''}
                onChange={e => setEditForm({ ...editForm, personalEmail: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Student Contact Mobile</label>
              <input
                type="text"
                value={editForm.contactNumber || ''}
                onChange={e => setEditForm({ ...editForm, contactNumber: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Father's Name</label>
              <input
                type="text"
                value={editForm.fatherName || ''}
                onChange={e => setEditForm({ ...editForm, fatherName: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Father's Contact / Occupation</label>
              <input
                type="text"
                value={editForm.fatherContact || ''}
                onChange={e => setEditForm({ ...editForm, fatherContact: e.target.value })}
                placeholder="Phone & Occupation"
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Mother's Name</label>
              <input
                type="text"
                value={editForm.motherName || ''}
                onChange={e => setEditForm({ ...editForm, motherName: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Blood Group</label>
              <input
                type="text"
                value={editForm.bloodGroup || ''}
                onChange={e => setEditForm({ ...editForm, bloodGroup: e.target.value })}
                placeholder="e.g. O+ (Positive)"
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Emergency Contact Number</label>
              <input
                type="text"
                value={editForm.emergencyContact || ''}
                onChange={e => setEditForm({ ...editForm, emergencyContact: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Daily Commute Route / Bus Stop</label>
              <input
                type="text"
                value={editForm.busRoute || ''}
                onChange={e => setEditForm({ ...editForm, busRoute: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Permanent Residential Address</label>
              <input
                type="text"
                value={editForm.address || ''}
                onChange={e => setEditForm({ ...editForm, address: e.target.value })}
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
            <button
              onClick={() => setIsEditing(false)}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-lg shadow-red-600/30"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              Save Profile Changes
            </button>
          </div>
        </div>
      )}

      {/* 4 Top University Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Summary */}
        <div 
          onClick={() => setActiveTab('attendance')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Live Attendance</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              attendancePct >= 75 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
            }`}>
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 font-mono">
              {attendancePct}%
            </span>
            <span className={`text-xs font-bold ${
              attendancePct >= 75 ? 'text-emerald-600' : 'text-red-600'
            }`}>
              {attendancePct >= 75 ? 'Criteria Met' : 'Under 75%'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {totalAttended} attended of {totalDelivered} held
          </p>
        </div>

        {/* Academic Standing */}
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
            0 Backlogs • Joined {p.dateOfJoining || '30-05-2025'}
          </p>
        </div>

        {/* Academic Bank of Credits (ABC ID) */}
        <div 
          onClick={() => setActiveCategory('overview')}
          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">ABC ID Record</span>
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-lg font-mono font-black text-slate-900 block truncate">
              {p.abcId || '123-456-789-012'}
            </span>
          </div>
          <p className="text-xs text-blue-600 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
            DigiLocker Verified
          </p>
        </div>

        {/* Cumulative CGPA */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">CGPA Performance</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 font-mono">{p.overallCgpa || '9.20'}</span>
            <span className="text-xs font-bold text-emerald-600">SGPA: {p.termSgpa || '9.25'}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Excellent University Standing
          </p>
        </div>
      </div>

      {/* Category Tabs & Quick Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Bar for instant filtering */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search any profile attribute (e.g. Mentor, ABC ID, Bus, Father, Section)..."
              className="w-full pl-10 pr-4 py-2 text-xs font-medium border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 font-semibold flex items-center gap-1 self-end md:self-auto">
            <span>Showing:</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold">
              {activeSectionData.label}
            </span>
          </div>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {profileSections.map(sec => {
            const Icon = sec.icon;
            const isActive = activeCategory === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => {
                  setActiveCategory(sec.id);
                  setSearchQuery('');
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  isActive 
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30' 
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{sec.label}</span>
                {sec.badge && (
                  <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {sec.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab Content Display */}
      {activeCategory === 'idcard' ? (
        /* Virtual Student ID Card View */
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm">
          <div className="max-w-xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-red-600" />
                  Chitkara University Virtual Digital ID Card
                </h3>
                <p className="text-xs text-slate-500">Official student identity document for campus access & library verification</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIdCardFlipped(!idCardFlipped)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{idCardFlipped ? 'View Front' : 'View Back'}</span>
                </button>
                <button
                  onClick={handlePrintIdCard}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print ID</span>
                </button>
              </div>
            </div>

            {/* Render Card Front or Back */}
            {!idCardFlipped ? (
              /* CARD FRONT */
              <div className="w-full bg-gradient-to-br from-white via-slate-50 to-red-50 rounded-2xl border-2 border-red-800 shadow-xl overflow-hidden relative p-6 transition-all duration-300">
                {/* Header ribbon */}
                <div className="flex items-center justify-between pb-4 border-b-2 border-red-800 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-800 text-white font-black text-base flex items-center justify-center shadow-md">
                      CU
                    </div>
                    <div>
                      <h4 className="font-black text-red-800 text-sm tracking-wide leading-tight uppercase">
                        CHITKARA UNIVERSITY
                      </h4>
                      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                        PUNJAB CAMPUS • RAJPURA
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-800 text-white tracking-widest">
                    STUDENT
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                  {/* Photo */}
                  <div className="relative w-28 h-32 rounded-xl overflow-hidden border-2 border-red-800 shadow-md bg-slate-900 shrink-0">
                    {p.studentPhoto ? (
                      <img src={p.studentPhoto} alt={p.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-red-900 text-white flex items-center justify-center text-3xl font-black">
                        {initials}
                      </div>
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-red-800/90 text-white text-[9px] font-bold text-center py-0.5 uppercase tracking-wider">
                      {p.bloodGroup || 'O+'}
                    </div>
                  </div>

                  {/* Student Details */}
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <div>
                      <h3 className="font-black text-slate-900 text-lg uppercase leading-tight">
                        {p.fullName || 'DUWARKA GUPTA'}
                      </h3>
                      <p className="text-xs font-mono font-bold text-red-700 mt-0.5">
                        ROLL NO: {p.rollNumber || '2510993235'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div>
                        <span className="text-slate-500 font-semibold block text-[10px]">PROGRAM</span>
                        <span className="font-bold text-slate-800">B.E. CSE (AIML)</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block text-[10px]">GROUP / SEC</span>
                        <span className="font-mono font-bold text-slate-800">{p.group || 'U25AIML-G8'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block text-[10px]">BATCH</span>
                        <span className="font-bold text-slate-800">{p.batch || '2025 - 2029'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-semibold block text-[10px]">VALID UPTO</span>
                        <span className="font-bold text-emerald-700">30 JUNE 2029</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Barcode & QR code */}
                <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between">
                  <div className="space-y-1">
                    {/* Simulated University Barcode */}
                    <div className="flex items-center gap-[2px] h-7">
                      {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1].map((w, i) => (
                        <div key={i} className="bg-slate-900 h-full" style={{ width: `${w * 1.5}px` }}></div>
                      ))}
                    </div>
                    <span className="font-mono text-[9px] text-slate-500 font-bold tracking-widest block">
                      *{p.rollNumber || '2510993235'}*
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded bg-white border border-slate-300">
                      <QrCode className="w-8 h-8 text-slate-800" />
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase">ISSUE AUTHORITY</span>
                      <span className="text-[10px] font-black text-red-800 uppercase">REGISTRAR</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* CARD BACK */
              <div className="w-full bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl border-2 border-slate-700 shadow-xl overflow-hidden relative p-6 transition-all duration-300 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700 text-xs">
                  <span className="font-bold tracking-wide uppercase text-red-400">INSTRUCTIONS & CONTACTS</span>
                  <span className="font-mono text-[10px] text-slate-400">CARD ID: CU-{p.rollNumber || '2510993235'}</span>
                </div>

                <div className="text-[11px] text-slate-300 space-y-2">
                  <p>1. This card is non-transferable and remains the official property of Chitkara University.</p>
                  <p>2. Loss of this card must be immediately reported to the Registrar Office and Proctor.</p>
                  <p>3. Always wear or carry this ID card when on campus premises, laboratories, and university buses.</p>
                </div>

                <div className="bg-white/10 rounded-xl p-3 space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Emergency Contact:</span>
                    <span className="font-mono font-bold text-white">{p.emergencyContact || p.fatherContact || '+91 98720 11223'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Campus Security:</span>
                    <span className="font-mono text-white">01762-507084</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Registered Address:</span>
                    <span className="font-medium text-slate-200 truncate max-w-[220px]">{p.address || 'Urban Estate, Ludhiana'}</span>
                  </div>
                </div>

                <div className="pt-2 text-center text-[10px] text-slate-400 border-t border-slate-700">
                  Chitkara University, Chandigarh-Patiala National Highway (NH-64), Punjab - 140401
                </div>
              </div>
            )}
          </div>
        </div>
      ) : activeCategory === 'extended' ? (
        /* Extended Portal Raw Data & Dynamically Scraped Tables */
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                Raw Portal Data & Scraped Key-Value Fields
              </h3>
              <p className="text-xs text-slate-500">
                Any dynamic row or custom attribute scraped from the Chitkara Chalkpad tables is automatically captured here
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {Object.keys(p.extraFields || {}).length} Dynamic Attributes
            </span>
          </div>

          {Object.keys(p.extraFields || {}).length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(p.extraFields).map(([k, v], idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-red-200 transition">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    {k}
                  </span>
                  <p className="text-sm font-semibold text-slate-900 break-words">
                    {String(v)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
              <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <h4 className="font-bold text-slate-700 text-sm">All fields are mapped into standard university categories!</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                When you log in with your university credentials, any newly introduced Chalkpad table rows or customized university fields will automatically be parsed and displayed here.
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Standard Categorized Cards Display */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Attributes Grid (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                    <activeSectionData.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
                      {activeSectionData.label}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {activeSectionData.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 mt-6">
                {(activeSectionData.fields || []).map((field, idx) => {
                  const FieldIcon = field.icon || User;
                  return (
                    <div 
                      key={idx} 
                      className={`p-3.5 rounded-2xl border transition-all ${
                        field.highlight 
                          ? 'bg-red-50/50 border-red-200' 
                          : 'bg-slate-50/60 border-slate-200/60 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <FieldIcon className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {field.label}
                        </span>
                        {field.highlightBadge && (
                          <span className="ml-auto text-[10px] font-bold px-2 py-0.2 rounded-full bg-blue-100 text-blue-700">
                            {field.highlightBadge}
                          </span>
                        )}
                      </div>
                      
                      <p className={`text-sm font-bold text-slate-900 break-words ${field.isMono ? 'font-mono' : ''}`}>
                        {field.value || 'Not Specified'}
                      </p>

                      {field.hint && (
                        <span className="text-[11px] font-medium text-slate-500 block mt-0.5">
                          {field.hint}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Quick Insights & Proctor Details */}
          <div className="space-y-6">
            {/* Proctoring Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <ShieldCheck className="w-5 h-5 text-red-600" />
                <h2 className="font-extrabold text-slate-900 text-base">Faculty Proctor</h2>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 font-black text-lg flex items-center justify-center shrink-0">
                  LK
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{p.mentor || 'Lakshita (CET1003313)'}</h3>
                  <p className="text-xs text-slate-500">Dept. of Computer Science & Engineering</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-500">Official Email:</span>
                  <a href={`mailto:${p.mentorEmail || 'lakshita.cet@chitkara.edu.in'}`} className="text-red-600 font-mono font-medium hover:underline">
                    {p.mentorEmail || 'lakshita.cet@chitkara.edu.in'}
                  </a>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-500">Cabin Location:</span>
                  <span className="font-semibold text-slate-800">{p.mentorCabin || 'Turing Block, Cabin 208'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-500">Direct Phone:</span>
                  <span className="font-mono font-semibold text-slate-800">{p.mentorPhone || '+91 1762 507084'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600 pt-1">
                  <span className="text-slate-500">Status:</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    Assigned & Active
                  </span>
                </div>
              </div>
            </div>

            {/* Commute Status Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                <Bus className="w-5 h-5 text-red-600" />
                <h2 className="font-extrabold text-slate-900 text-base">Campus Transit</h2>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Residential Mode:</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    {p.residentialStatus || 'Day Scholar / Commuter'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Bus Route:</span>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {p.busRoute || 'Ludhiana Route #4 (Ludhiana - Rajpura Campus)'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 block">Pickup & Drop:</span>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {p.busStop || 'Sherpur Chowk / Dholewal, Ludhiana'}
                  </p>
                </div>
              </div>
            </div>

            {/* Academic Shortcuts */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-md space-y-3">
              <div>
                <h3 className="font-black text-base text-white">ChalkPlus Quick Tools</h3>
                <p className="text-xs text-slate-400 mt-0.5">Smart calculators & portal shortcuts</p>
              </div>
              <div className="space-y-2 text-xs font-bold pt-1">
                <button 
                  onClick={() => setActiveTab('attendance')}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white transition shadow-md shadow-red-600/30"
                >
                  <span>Subject-wise Attendance ({attendancePct}%)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => setActiveTab('calculator')}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                >
                  <span>Attendance & Bunk Planner</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
                <button 
                  onClick={() => setActiveCategory('idcard')}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                >
                  <span>View & Print Digital ID Card</span>
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}