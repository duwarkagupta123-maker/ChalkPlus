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
  Info,
  Clock,
  Briefcase,
  Users
} from 'lucide-react';

export default function ProfileView({ student, setStudent, setActiveTab, overallAttendance = {} }) {
  const p = student?.profile || {};
  const [activeCategory, setActiveCategory] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [idCardFlipped, setIdCardFlipped] = useState(false);
  const [editForm, setEditForm] = useState({ ...p });

  const initials = p.fullName
    ? p.fullName.split(' ').filter(Boolean).map(n => n[0]).join('').substring(0, 2)
    : (p.rollNumber ? p.rollNumber.substring(0, 2) : 'CU');

  const enrolledSubjectsCount = student?.attendance?.length || student?.courses?.length || 0;
  const hasAttendance = overallAttendance && typeof overallAttendance.totalDelivered === 'number' && overallAttendance.totalDelivered > 0;
  const attendancePct = hasAttendance ? overallAttendance.overallPercentage : null;

  const handleSave = () => {
    const updatedProfile = { ...p, ...editForm };
    if (setStudent) {
      setStudent(prev => ({
        ...prev,
        profile: updatedProfile
      }));
    }
    try {
      const stored = sessionStorage.getItem('cuiet_student_data');
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.profile = updatedProfile;
        sessionStorage.setItem('cuiet_student_data', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn('Could not persist updated profile:', e);
    }
    setIsEditing(false);
  };

  const handlePrintIdCard = () => {
    window.print();
  };

  // Resolve genuine CGPA / SGPA from profile, results, or scraped attributes
  const resolvedCgpa = useMemo(() => {
    if (p.overallCgpa && p.overallCgpa !== '0') return String(p.overallCgpa);
    if (student?.results?.cgpa && student?.results?.cgpa !== '0') return String(student.results.cgpa);
    if (p.cgpa && p.cgpa !== '0') return String(p.cgpa);
    if (p.extraFields) {
      for (const [k, v] of Object.entries(p.extraFields)) {
        if (k.toLowerCase().includes('cgpa') && /^[0-9]\.[0-9]{1,2}$/.test(String(v))) return String(v);
      }
      for (const [k, v] of Object.entries(p.extraFields)) {
        if (/^[0-9]\.[0-9]{1,2}$/.test(String(v)) && parseFloat(v) >= 5.0 && parseFloat(v) <= 10.0) return String(v);
      }
    }
    return null;
  }, [p, student]);

  const resolvedSgpa = useMemo(() => {
    if (p.termSgpa && p.termSgpa !== '0') return String(p.termSgpa);
    if (student?.results?.sgpa && student?.results?.sgpa !== '0') return String(student.results.sgpa);
    if (p.sgpa && p.sgpa !== '0') return String(p.sgpa);
    return resolvedCgpa;
  }, [p, student, resolvedCgpa]);

  // Intelligently categorize any dynamic table attributes directly into their respective options (no generic "Additional" section)
  const categorizedExtraFields = useMemo(() => {
    const extra = p.extraFields || {};
    const academic = [];
    const personal = [];
    const family = [];
    const commute = [];
    const mentor = [];

    const alreadyDisplayed = new Set([
      'full official name', 'full name', 'name', 'student name', 'university roll number', 'roll number', 'roll no',
      'registration number', 'reg no', 'program / specialization', 'program', 'academic group & section',
      'section', 'group', 'current study period', 'study period', 'semester', 'current semester',
      'batch duration', 'batch', 'date of university joining', 'date of joining', 'form number',
      'admission number', 'academic bank of credits (abc id)', 'abc id', 'academic standing status',
      'cumulative gpa (cgpa)', 'term sgpa', 'semester sgpa', 'overall cgpa', 'cgpa', 'sgpa',
      'chitkara official email', 'official email', 'email', 'personal email address', 'personal email',
      'student mobile number', 'mobile number', 'contact number', 'alternate mobile number', 'date of birth',
      'dob', 'blood group', 'gender', 'category', 'domicile / state', 'domicile', 'nationality', 'religion',
      'library card number', 'anti-ragging reference', "father's full name", 'father name', "father's occupation",
      "father's contact phone", "mother's full name", 'mother name', "mother's occupation", "mother's contact phone",
      'designated local guardian', 'emergency contact', 'residential status', 'university bus route',
      'pickup / drop-off stop', 'hostel accommodation block', 'hostel room number', 'permanent registered address',
      'city, state, postal pin & country', 'assigned faculty proctor', 'academic department', 'official faculty email',
      'office cabin location', 'direct office phone'
    ]);

    for (const [rawK, rawV] of Object.entries(extra)) {
      if (!rawV || rawV === '-' || String(rawV).toLowerCase() === 'n/a' || String(rawV).toLowerCase() === 'null') continue;
      const k = String(rawK).replace(/[:]/g, '').trim();
      const lower = k.toLowerCase();
      const valStr = String(rawV).trim();
      const valLower = valStr.toLowerCase();

      // STRICT FILTER 1: Label must contain alphabetic characters (discards pure numeric labels like "20", "25", "30", "155000")
      if (!/[a-zA-Z]/.test(k)) continue;

      // STRICT FILTER 2: Value must not be an action button like "Print", "View", "Download"
      if (['print', 'view', 'download', 'action', 'click here'].includes(valLower)) continue;

      // STRICT FILTER 3: Label must not be a generic table header
      if (['sr no', 's.no', 's.no.', 'action', 'total', 'subject code', 'max marks', 'marks obtained'].includes(lower)) continue;

      // STRICT FILTER 4: Discard if already displayed or if it matches CGPA (handled separately)
      if (alreadyDisplayed.has(lower) || lower.includes('cgpa') || lower.includes('sgpa')) continue;

      const item = {
        label: k,
        value: valStr,
        isMono: /[0-9]{4,}/.test(valStr)
      };

      if (lower.includes('father') || lower.includes('mother') || lower.includes('guardian') || lower.includes('emergency') || lower.includes('parent') || lower.includes('relation') || lower.includes('income') || lower.includes('occupation')) {
        item.icon = Heart;
        family.push(item);
      } else if (lower.includes('bus') || lower.includes('hostel') || lower.includes('room') || lower.includes('bed') || lower.includes('mess') || lower.includes('route') || lower.includes('stop') || lower.includes('address') || lower.includes('city') || lower.includes('state') || lower.includes('pin') || lower.includes('zip') || lower.includes('country') || lower.includes('resident') || lower.includes('transit') || lower.includes('transport') || lower.includes('commute')) {
        item.icon = Bus;
        commute.push(item);
      } else if (lower.includes('mentor') || lower.includes('proctor') || lower.includes('cabin') || lower.includes('faculty') || lower.includes('advisor')) {
        item.icon = ShieldCheck;
        mentor.push(item);
      } else if (lower.includes('name') || lower.includes('birth') || lower.includes('dob') || lower.includes('gender') || lower.includes('sex') || lower.includes('blood') || lower.includes('category') || lower.includes('caste') || lower.includes('domicile') || lower.includes('nation') || lower.includes('relig') || lower.includes('tongue') || lower.includes('marital') || lower.includes('email') || lower.includes('phone') || lower.includes('mobile') || lower.includes('contact') || lower.includes('aadhaar')) {
        item.icon = User;
        personal.push(item);
      } else if (lower.includes('roll') || lower.includes('reg') || lower.includes('degree') || lower.includes('program') || lower.includes('batch') || lower.includes('semester') || lower.includes('credit') || lower.includes('form') || lower.includes('admission') || lower.includes('status') || lower.includes('abc') || lower.includes('anti-ragging') || lower.includes('library') || lower.includes('exam') || lower.includes('rank') || lower.includes('board') || lower.includes('school') || lower.includes('college') || lower.includes('university') || lower.includes('quota') || lower.includes('fee category') || lower.includes('course')) {
        item.icon = GraduationCap;
        academic.push(item);
      }
      // Non-profile items are cleanly ignored instead of polluting the UI
    }

    return { academic, personal, family, commute, mentor };
  }, [p.extraFields]);

  // Build section definitions containing ONLY fields that were actually fetched (non-empty)
  const profileSections = useMemo(() => {
    const sections = [
      {
        id: 'all',
        label: 'Complete Record',
        icon: BookOpen,
        badge: 'All Data',
        description: 'Unified overview of all authenticated records and attributes fetched from Chitkara University',
        isAllView: true,
        fields: []
      },
      {
        id: 'overview',
        label: 'Academic Standing',
        icon: GraduationCap,
        badge: p.studyPeriod || (p.currentSemester ? `Sem ${p.currentSemester}` : null),
        description: 'University registration, branch, group, semester, and academic standing details',
        fields: [
          ...[
            resolvedCgpa && { 
              label: 'Cumulative GPA (CGPA)', 
              value: `${resolvedCgpa} / 10`, 
              isMono: true, 
              icon: Award, 
              highlight: true, 
              highlightBadge: 'University Certified' 
            },
            resolvedSgpa && { 
              label: 'Semester Term SGPA', 
              value: `${resolvedSgpa} / 10`, 
              isMono: true, 
              icon: Award, 
              highlight: true 
            },
            p.institute && { label: 'University & Institute', value: p.institute, hint: p.campus, icon: Building },
            p.program && { label: 'Program / Specialization', value: p.degree ? `${p.degree} in ${p.program}` : p.program, icon: GraduationCap },
            p.rollNumber && { label: 'University Roll Number', value: p.rollNumber, isMono: true, icon: Award, highlight: true },
            p.registrationNumber && p.registrationNumber !== p.rollNumber && { label: 'Registration Number', value: p.registrationNumber, isMono: true, icon: FileText },
            (p.group || p.section) && { label: 'Academic Group & Section', value: p.group ? `${p.group}${p.section && p.section !== p.group ? ` (${p.section})` : ''}` : p.section, isMono: true, icon: Users },
            (p.currentSemester || p.studyPeriod) && { label: 'Current Study Period', value: p.studyPeriod || `Semester ${p.currentSemester}`, icon: Calendar },
            p.batch && { label: 'Batch Duration', value: p.batch, hint: p.dateOfJoining ? `Joined on ${p.dateOfJoining}` : null, icon: Clock },
            p.dateOfJoining && { label: 'Date of University Joining', value: p.dateOfJoining, icon: Calendar },
            p.formNumber && { label: 'Form Number', value: p.formNumber, isMono: true, icon: FileText },
            p.admissionNumber && { label: 'Admission Number', value: p.admissionNumber, isMono: true, icon: FileText },
            p.abcId && { label: 'Academic Bank of Credits (ABC ID)', value: p.abcId, isMono: true, icon: ShieldCheck, highlightBadge: 'DigiLocker' },
            p.academicStatus && { label: 'Academic Standing Status', value: p.academicStatus, icon: BadgeCheck, statusColor: 'emerald' },
          ].filter(Boolean),
          ...categorizedExtraFields.academic
        ]
      },
      {
        id: 'personal',
        label: 'Personal & Identity',
        icon: User,
        badge: p.bloodGroup || null,
        description: 'Official student contact information, email, date of birth, and identity records',
        fields: [
          ...[
            p.fullName && { label: 'Full Official Name', value: p.fullName, icon: User },
            p.email && { label: 'Chitkara Official Email', value: p.email, isMono: true, icon: Mail, copyable: true },
            p.personalEmail && { label: 'Personal Email Address', value: p.personalEmail, isMono: true, icon: Mail, copyable: true },
            p.contactNumber && { label: 'Student Mobile Number', value: p.contactNumber, isMono: true, icon: Phone },
            p.alternateNumber && { label: 'Alternate Mobile Number', value: p.alternateNumber, isMono: true, icon: Phone },
            p.dob && { label: 'Date of Birth', value: p.dob, icon: Calendar },
            p.bloodGroup && { label: 'Blood Group', value: p.bloodGroup, icon: Heart, statusColor: 'rose' },
            p.gender && { label: 'Gender', value: p.gender, icon: User },
            p.category && { label: 'Category', value: p.category, icon: Building },
            p.domicile && { label: 'Domicile / State', value: p.domicile, icon: Building },
            p.nationality && { label: 'Nationality', value: p.nationality, icon: User },
            p.religion && { label: 'Religion', value: p.religion, icon: User },
            p.libraryCardNo && { label: 'Library Card Number', value: p.libraryCardNo, isMono: true, icon: BookOpen },
            p.antiRaggingRef && { label: 'Anti-Ragging Reference', value: p.antiRaggingRef, isMono: true, icon: ShieldCheck },
          ].filter(Boolean),
          ...categorizedExtraFields.personal
        ]
      },
      {
        id: 'family',
        label: 'Family & Emergency',
        icon: Heart,
        badge: (p.fatherName || p.motherName) ? 'Parents' : null,
        description: 'Parental records, guardian designations, and emergency contact numbers',
        fields: [
          ...[
            p.fatherName && { label: "Father's Full Name", value: p.fatherName, icon: User },
            p.fatherOccupation && { label: "Father's Occupation", value: p.fatherOccupation, icon: Briefcase },
            p.fatherContact && { label: "Father's Contact Phone", value: p.fatherContact, isMono: true, icon: Phone },
            p.motherName && { label: "Mother's Full Name", value: p.motherName, icon: User },
            p.motherOccupation && { label: "Mother's Occupation", value: p.motherOccupation, icon: Briefcase },
            p.motherContact && { label: "Mother's Contact Phone", value: p.motherContact, isMono: true, icon: Phone },
            p.guardianName && { label: 'Designated Local Guardian', value: p.guardianName, icon: Users },
            p.emergencyContact && { label: 'Emergency Contact', value: p.emergencyContact, isMono: true, icon: Phone, highlight: true },
          ].filter(Boolean),
          ...categorizedExtraFields.family
        ]
      },
      {
        id: 'commute',
        label: 'Commute & Residence',
        icon: Bus,
        badge: p.residentialStatus || null,
        description: 'Residential classification, transit routes, hostel details, and registered addresses',
        fields: [
          ...[
            p.residentialStatus && { label: 'Residential Status', value: p.residentialStatus, icon: Home, statusColor: 'emerald' },
            p.hostelResident && { label: 'Hostel Resident', value: 'Yes (Hosteler)', icon: Home, statusColor: 'emerald' },
            p.transportSubscribed && { label: 'University Transport', value: 'Subscribed / Bus Pass Active', icon: Bus, statusColor: 'emerald' },
            p.busRoute && { label: 'University Bus Route', value: p.busRoute, icon: Bus, highlight: true },
            p.busStop && { label: 'Pickup / Drop-off Stop', value: p.busStop, icon: MapPin },
            p.hostelBlock && p.hostelBlock !== 'N/A' && { label: 'Hostel Accommodation Block', value: p.hostelBlock, icon: Building },
            p.roomNumber && p.roomNumber !== 'N/A' && { label: 'Hostel Room Number', value: p.roomNumber, icon: Home },
            p.address && { label: 'Permanent Registered Address', value: p.address, icon: MapPin },
            (p.city || p.state || p.pinCode || p.country) && {
              label: 'City, State, Postal PIN & Country',
              value: [p.city, p.state, p.pinCode, p.country].filter(Boolean).join(', '),
              icon: MapPin
            },
          ].filter(Boolean),
          ...categorizedExtraFields.commute
        ]
      },
      {
        id: 'mentor',
        label: 'Teacher Proctor / Mentor',
        icon: ShieldCheck,
        badge: p.mentor ? 'Assigned' : null,
        description: 'Assigned proctor faculty details, department, official email, and consultation records',
        fields: [
          ...[
            p.mentor && { label: 'Assigned Faculty Proctor', value: p.mentor, icon: User, highlight: true },
            p.mentorDepartment && { label: 'Academic Department', value: p.mentorDepartment, icon: Building },
            p.mentorEmail && { label: 'Official Faculty Email', value: p.mentorEmail, isMono: true, icon: Mail, copyable: true },
            p.mentorCabin && { label: 'Office Cabin Location', value: p.mentorCabin, icon: MapPin },
            p.mentorPhone && { label: 'Direct Office Phone', value: p.mentorPhone, isMono: true, icon: Phone },
          ].filter(Boolean),
          ...categorizedExtraFields.mentor
        ]
      },
      {
        id: 'idcard',
        label: 'Digital Student ID Card',
        icon: CreditCard,
        badge: 'Virtual Card',
        description: 'Official interactive digital Chitkara University student identification card',
        isSpecialView: true,
        fields: []
      }
    ];

    // Filter out sections that have NO fetched fields (unless they are special views like ID Card or All Records)
    return sections.filter(sec => sec.isAllView || sec.isSpecialView || (sec.fields && sec.fields.length > 0));
  }, [p, student, categorizedExtraFields]);

  // Handle search filtering over truly fetched fields
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return profileSections;
    const q = searchQuery.toLowerCase().trim();

    return profileSections.map(section => {
      if (section.isSpecialView || section.isRawView) return section;
      const matched = (section.fields || []).filter(
        f => f.label.toLowerCase().includes(q) || String(f.value).toLowerCase().includes(q)
      );
      return {
        ...section,
        fields: matched
      };
    }).filter(section => (section.fields && section.fields.length > 0) || section.isAllView || section.isSpecialView || section.isRawView);
  }, [profileSections, searchQuery]);

  // Ensure active category is always valid among available sections
  const activeSectionData = profileSections.find(s => s.id === activeCategory) || profileSections[0] || { fields: [] };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Banner Card with Student Avatar & University Status */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-red-700 to-slate-900 text-white p-6 sm:p-8 shadow-2xl border border-red-500/20">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-red-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Real University Photo if available, otherwise fallback initials */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-white/40 shadow-2xl bg-slate-900 shrink-0 group">
              {p.studentPhoto ? (
                <img
                  src={p.studentPhoto}
                  alt={p.fullName || 'Student'}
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
                {p.instituteAbbr && (
                  <span className="px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-red-500/40 text-red-100 border border-red-400/30 backdrop-blur-md">
                    {p.instituteAbbr} {p.degree ? `• ${p.degree}` : ''}
                  </span>
                )}
                {p.academicStatus && (
                  <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 flex items-center gap-1.5 backdrop-blur-md">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-300" />
                    {p.academicStatus}
                  </span>
                )}
                {p.abcId && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-white/10 text-slate-200 border border-white/15">
                    ABC: {p.abcId}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight drop-shadow-sm">
                {p.fullName || (p.rollNumber ? `Student (${p.rollNumber})` : 'Chitkara Student')}
              </h1>

              <p className="text-red-100/90 text-sm flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">
                {p.rollNumber && (
                  <span>Roll: <span className="font-mono font-bold text-white bg-white/15 px-2 py-0.5 rounded-md">{p.rollNumber}</span></span>
                )}
                {(p.group || p.section) && (
                  <>
                    <span>•</span>
                    <span>Group: <span className="font-mono font-semibold text-white">{p.group || p.section}</span></span>
                  </>
                )}
                {p.batch && (
                  <>
                    <span>•</span>
                    <span>{p.batch}</span>
                  </>
                )}
                {(p.studyPeriod || p.currentSemester) && (
                  <>
                    <span>•</span>
                    <span className="text-amber-300 font-semibold">{p.studyPeriod || `Sem ${p.currentSemester}`}</span>
                  </>
                )}
                {resolvedCgpa && (
                  <>
                    <span>•</span>
                    <span className="text-amber-300 font-black bg-amber-400/20 px-2 py-0.5 rounded-md border border-amber-400/30">
                      CGPA: {resolvedCgpa}
                    </span>
                  </>
                )}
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
            {hasAttendance && (
              <button
                onClick={() => setActiveTab('attendance')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-lg shadow-red-600/40 active:scale-95"
              >
                <span>Attendance ({attendancePct}%)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Form Drawer */}
      {isEditing && (
        <div className="bg-white rounded-3xl border border-red-200 p-6 sm:p-8 shadow-xl animate-fadeIn">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div>
              <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-red-600" />
                Edit Student Profile Attributes
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Local edits are preserved for your current session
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
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Contact Number</label>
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
                placeholder="e.g. O+"
                className="w-full text-sm font-medium border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500 bg-slate-50 focus:bg-white transition"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Permanent Address</label>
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
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Top Quick Highlight Metric Cards - Only rendered if corresponding data exists */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Summary */}
        {hasAttendance && (
          <div
            onClick={() => setActiveTab('attendance')}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Live Attendance</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${attendancePct >= 75 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                }`}>
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 font-mono">
                {attendancePct}%
              </span>
              <span className={`text-xs font-bold ${attendancePct >= 75 ? 'text-emerald-600' : 'text-red-600'
                }`}>
                {attendancePct >= 75 ? 'Criteria Met' : 'Under 75%'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {overallAttendance.totalAttended} attended of {overallAttendance.totalDelivered} held
            </p>
          </div>
        )}

        {/* Cumulative CGPA Highlight Card */}
        {resolvedCgpa && (
          <div
            onClick={() => setActiveTab('results')}
            className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Cumulative CGPA</span>
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 font-mono">
                {resolvedCgpa}
              </span>
              <span className="text-xs font-bold text-amber-600">/ 10 Scale</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Official University Standing
            </p>
          </div>
        )}

        {/* Academic Standing */}
        {(p.currentSemester || p.batch) && (
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Academic Standing</span>
              <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {p.currentSemester ? `Sem ${p.currentSemester}` : p.batch}
              </span>
              <span className="text-xs font-bold text-purple-600">Active</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {p.batch ? `Batch ${p.batch}` : 'Registered Student'}
            </p>
          </div>
        )}

        {/* Enrolled Courses Count */}
        {enrolledSubjectsCount > 0 && (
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
              <span className="text-3xl font-extrabold text-slate-900 font-mono">{enrolledSubjectsCount}</span>
              <span className="text-xs font-bold text-blue-600">Subjects</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Verified from University Portal
            </p>
          </div>
        )}

        {/* Academic Group / Section */}
        {(p.group || p.section) && (
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Academic Group</span>
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center font-mono font-bold text-xs">
                {p.section || 'SEC'}
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900 font-mono">{p.group || p.section}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 truncate">
              {p.campus || 'Punjab Campus, Rajpura'}
            </p>
          </div>
        )}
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
              placeholder="Search fetched profile attributes..."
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

          {activeSectionData?.label && (
            <div className="text-xs text-slate-500 font-semibold flex items-center gap-1 self-end md:self-auto">
              <span>Viewing:</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold">
                {activeSectionData.label}
              </span>
            </div>
          )}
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
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${isActive
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{sec.label}</span>
                {sec.badge && (
                  <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-black ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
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
      {activeCategory === 'all' ? (
        <div className="space-y-6">
          {profileSections.filter(s => !s.isAllView && !s.isSpecialView && !s.isRawView).map((sec) => {
            const SecIcon = sec.icon || User;
            return (
              <div key={sec.id} className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                      <SecIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
                        {sec.label}
                      </h2>
                      {sec.description && (
                        <p className="text-xs text-slate-500">{sec.description}</p>
                      )}
                    </div>
                  </div>
                  {sec.badge && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                      {sec.badge}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sec.fields.map((field, idx) => {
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
                        </div>
                        <p className={`text-sm font-bold text-slate-900 break-words ${field.isMono ? 'font-mono' : ''}`}>
                          {field.value}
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
            );
          })}


        </div>
      ) : activeCategory === 'idcard' ? (
        /* Virtual Student ID Card View - strictly using fetched values */
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm">
          <div className="max-w-xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-red-600" />
                  Chitkara University Digital Student ID Card
                </h3>
                <p className="text-xs text-slate-500">Student identity card for campus identification</p>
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
                  <span>Print</span>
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
                        {p.campus || 'PUNJAB CAMPUS, RAJPURA'}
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
                      <img src={p.studentPhoto} alt={p.fullName || 'Student'} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-red-900 text-white flex items-center justify-center text-3xl font-black">
                        {initials}
                      </div>
                    )}
                    {p.bloodGroup && (
                      <div className="absolute bottom-0 inset-x-0 bg-red-800/90 text-white text-[9px] font-bold text-center py-0.5 uppercase tracking-wider">
                        {p.bloodGroup}
                      </div>
                    )}
                  </div>

                  {/* Student Details */}
                  <div className="flex-1 space-y-2 text-center sm:text-left">
                    <div>
                      <h3 className="font-black text-slate-900 text-lg uppercase leading-tight">
                        {p.fullName || 'CHITKARA STUDENT'}
                      </h3>
                      {p.rollNumber && (
                        <p className="text-xs font-mono font-bold text-red-700 mt-0.5">
                          ROLL NO: {p.rollNumber}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      {p.program && (
                        <div>
                          <span className="text-slate-500 font-semibold block text-[10px]">PROGRAM</span>
                          <span className="font-bold text-slate-800">{p.program}</span>
                        </div>
                      )}
                      {(p.group || p.section) && (
                        <div>
                          <span className="text-slate-500 font-semibold block text-[10px]">GROUP / SEC</span>
                          <span className="font-mono font-bold text-slate-800">{p.group || p.section}</span>
                        </div>
                      )}
                      {p.batch && (
                        <div>
                          <span className="text-slate-500 font-semibold block text-[10px]">BATCH</span>
                          <span className="font-bold text-slate-800">{p.batch}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer Barcode & QR code */}
                {p.rollNumber && (
                  <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-[2px] h-7">
                        {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1].map((w, i) => (
                          <div key={i} className="bg-slate-900 h-full" style={{ width: `${w * 1.5}px` }}></div>
                        ))}
                      </div>
                      <span className="font-mono text-[9px] text-slate-500 font-bold tracking-widest block">
                        *{p.rollNumber}*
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
                )}
              </div>
            ) : (
              /* CARD BACK */
              <div className="w-full bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl border-2 border-slate-700 shadow-xl overflow-hidden relative p-6 transition-all duration-300 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700 text-xs">
                  <span className="font-bold tracking-wide uppercase text-red-400">INSTRUCTIONS</span>
                  {p.rollNumber && (
                    <span className="font-mono text-[10px] text-slate-400">ROLL: {p.rollNumber}</span>
                  )}
                </div>

                <div className="text-[11px] text-slate-300 space-y-2">
                  <p>1. This card is non-transferable and remains the official property of Chitkara University.</p>
                  <p>2. Loss of this card must be immediately reported to the Registrar Office.</p>
                  <p>3. Always wear or carry this ID card when on campus premises, laboratories, and buses.</p>
                </div>

                {p.address && (
                  <div className="bg-white/10 rounded-xl p-3 space-y-1.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Registered Address:</span>
                      <span className="font-medium text-slate-200 truncate max-w-[220px]">{p.address}</span>
                    </div>
                  </div>
                )}

                <div className="pt-2 text-center text-[10px] text-slate-400 border-t border-slate-700">
                  Chitkara University, Chandigarh-Patiala National Highway (NH-64), Punjab - 140401
                </div>
              </div>
            )}
          </div>
        </div>

      ) : (
        /* Standard Categorized Cards Display - ONLY SHOWING REAL FETCHED ATTRIBUTES */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Attributes Grid (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  {activeSectionData.icon && (
                    <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold">
                      <activeSectionData.icon className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
                      {activeSectionData.label}
                    </h2>
                    {activeSectionData.description && (
                      <p className="text-xs text-slate-500">
                        {activeSectionData.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {activeSectionData.fields && activeSectionData.fields.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-6 mt-6">
                  {activeSectionData.fields.map((field, idx) => {
                    const FieldIcon = field.icon || User;
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-2xl border transition-all ${field.highlight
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
                          {field.value}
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
              ) : (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 mt-6">
                  <p className="text-xs text-slate-500">No {activeSectionData.label} attributes returned from portal.</p>
                </div>
              )}
            </div>


          </div>

          {/* Right Column: Faculty Proctor & Quick Links */}
          <div className="space-y-6">
            {/* Proctoring Card - rendered only if mentor was fetched */}
            {p.mentor && (
              <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6">
                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
                  <ShieldCheck className="w-5 h-5 text-red-600" />
                  <h2 className="font-extrabold text-slate-900 text-base">Faculty Proctor</h2>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-700 font-black text-lg flex items-center justify-center shrink-0">
                    {p.mentor.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('')}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{p.mentor}</h3>
                    {p.mentorDepartment && (
                      <p className="text-xs text-slate-500">{p.mentorDepartment}</p>
                    )}
                  </div>
                </div>

                {p.mentorEmail && (
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-slate-500">Official Email:</span>
                      <a href={`mailto:${p.mentorEmail}`} className="text-red-600 font-mono font-medium hover:underline">
                        {p.mentorEmail}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Academic Shortcuts */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-md space-y-3">
              <div>
                <h3 className="font-black text-base text-white">ChalkPlus Portal Tools</h3>
                <p className="text-xs text-slate-400 mt-0.5">Direct shortcuts to academic views</p>
              </div>
              <div className="space-y-2 text-xs font-bold pt-1">
                {hasAttendance && (
                  <button
                    onClick={() => setActiveTab('attendance')}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white transition shadow-md shadow-red-600/30"
                  >
                    <span>View Attendance ({attendancePct}%)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('calculator')}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                >
                  <span>Attendance & Bunk Calculator</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                </button>
                <button
                  onClick={() => setActiveCategory('idcard')}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                >
                  <span>View Digital ID Card</span>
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