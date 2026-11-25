import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';
import { 
  Search, 
  User, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  GraduationCap, 
  Building, 
  Calendar, 
  Users, 
  ShieldCheck, 
  ArrowRight,
  ExternalLink,
  Maximize2,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LookupPage() {
  const { studentData } = useAuth();
  const [searchRoll, setSearchRoll] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [directoryList, setDirectoryList] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Fetch all known students on mount
  useEffect(() => {
    apiFetch('/api/student/directory')
      .then(({ data: d }) => {
        if (d.success && d.students) {
          setDirectoryList(d.students);
        }
      })
      .catch(() => {});
  }, []);

  const handleSearch = async (rollToSearch) => {
    const roll = (rollToSearch || searchRoll).trim();
    if (!roll) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const { data } = await apiFetch(`/api/student/lookup?rollNumber=${encodeURIComponent(roll)}`);

      if (data.success) {
        if (data.found && data.student) {
          setResult(data.student);
        } else {
          setError(data.message || `No student found for Roll Number ${roll}.`);
        }
      } else {
        setError(data.error || 'Failed to search student record.');
      }
    } catch (err) {
      setError('Connection error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const currentRoll = studentData?.profile?.rollNumber || '';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-slate-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                CUIET Student Directory
              </span>
              <span className="text-xs text-slate-300">
                Official Student Photo & Record Lookup
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Roll Number Student Lookup
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Enter any student's university Roll Number to instantly retrieve their verified full name, academic branch, group, and official portal photograph.
            </p>
          </div>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
          Enter University Roll Number
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchRoll}
              onChange={(e) => setSearchRoll(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="e.g. 2510993235"
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white transition"
            />
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={loading || !searchRoll.trim()}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white rounded-xl text-sm font-bold transition shadow-md shadow-red-600/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Searching...</span>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Lookup Student</span>
              </>
            )}
          </button>
        </div>

        {/* Quick action chips */}
        <div className="flex flex-wrap items-center gap-2 mt-4 text-xs">
          <span className="text-slate-500 font-medium">Quick Lookup:</span>
          <button
            onClick={() => {
              setSearchRoll(currentRoll);
              handleSearch(currentRoll);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-semibold transition border border-slate-200"
          >
            My Roll No ({currentRoll})
          </button>
          {directoryList
            .filter(s => s.rollNumber !== currentRoll)
            .slice(0, 3)
            .map(s => (
              <button
                key={s.rollNumber}
                onClick={() => {
                  setSearchRoll(s.rollNumber);
                  handleSearch(s.rollNumber);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-mono font-semibold transition border border-slate-200"
              >
                {s.fullName?.split(' ')[0]} ({s.rollNumber})
              </button>
            ))}
        </div>
      </div>

      {/* Search Result Card */}
      {result && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden animate-fadeIn">
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 p-6 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Verified University Student Record
              </span>
            </div>
            <span className="text-xs text-slate-300 font-mono">
              Roll No: {result.rollNumber}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-start">
              {/* Large Student Photograph */}
              <div className="relative group shrink-0 mx-auto md:mx-0">
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-4 border-slate-100 shadow-xl bg-slate-900">
                  {result.studentPhoto ? (
                    <img 
                      src={result.studentPhoto} 
                      alt={result.fullName} 
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        if (!e.currentTarget.dataset.retried) {
                          e.currentTarget.dataset.retried = 'true';
                          e.currentTarget.src = `/api/student/photo-proxy?url=${encodeURIComponent(result.studentPhoto)}`;
                          return;
                        }
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.parentElement?.querySelector('.fallback-initials');
                        if (fallback) fallback.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`fallback-initials w-full h-full bg-slate-800 flex items-center justify-center text-4xl font-black text-white ${result.studentPhoto ? 'hidden' : 'flex'}`}>
                    {result.fullName ? result.fullName.slice(0, 2) : 'CU'}
                  </div>
                </div>

                {result.studentPhoto && (
                  <button
                    onClick={() => setSelectedPhoto(result.studentPhoto)}
                    className="absolute bottom-2 right-2 p-2 rounded-xl bg-black/70 hover:bg-black text-white shadow-md transition"
                    title="Expand Photo"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Student Details Column */}
              <div className="flex-1 space-y-4 text-left w-full">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {result.batch && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
                        {result.batch}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {result.status || 'Active Standing'}
                    </span>
                    {result.group && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
                        {result.group}
                      </span>
                    )}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                    {result.fullName}
                  </h2>
                  {result.program && (
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                      {result.program}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-500 font-medium block">University Roll Number</span>
                    <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">{result.rollNumber}</span>
                  </div>
                  {result.semester && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-slate-500 font-medium block">Academic Semester</span>
                      <span className="font-bold text-slate-900 text-sm mt-0.5 block">Semester {result.semester}</span>
                    </div>
                  )}
                  {result.institute && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-slate-500 font-medium block">Institute / College</span>
                      <span className="font-semibold text-slate-800 mt-0.5 block">{result.institute}</span>
                    </div>
                  )}
                  {result.campus && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-slate-500 font-medium block">Campus Location</span>
                      <span className="font-semibold text-slate-800 mt-0.5 block">{result.campus}</span>
                    </div>
                  )}
                  {result.mentor && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 sm:col-span-2">
                      <span className="text-slate-500 font-medium block">Teacher Proctor / Mentor</span>
                      <span className="font-semibold text-slate-800 mt-0.5 block">{result.mentor}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error / Not Found Message */}
      {error && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-900 animate-fadeIn flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <h3 className="font-bold text-sm text-amber-950">Record Notice</h3>
            <p className="text-amber-800 leading-relaxed">{error}</p>
            <p className="text-amber-700 pt-2 font-medium">
              Tip: As other students log in using their credentials and OTP, their official university photo and profile are indexed automatically into this directory.
            </p>
          </div>
        </div>
      )}

      {/* Directory of Indexed Students */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-red-600" />
            <h3 className="font-bold text-slate-900 text-base">
              Chitkara University Verified Student Directory
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {directoryList.length} Verified Student{directoryList.length === 1 ? '' : 's'}
          </span>
        </div>

        {directoryList.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <h4 className="font-bold text-slate-700 text-sm">No other student sessions active</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Zero simulated or fake data policy. Only genuine Chitkara University students who authenticate live through this portal will appear in this directory.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {directoryList.map((s) => (
              <div
                key={s.rollNumber}
                onClick={() => {
                  setSearchRoll(s.rollNumber);
                  handleSearch(s.rollNumber);
                }}
                className="p-4 rounded-xl border border-slate-200 hover:border-red-500 hover:shadow-md transition cursor-pointer bg-white group flex items-center gap-3.5"
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                  {s.studentPhoto ? (
                    <img 
                      src={s.studentPhoto} 
                      alt={s.fullName} 
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.parentElement?.querySelector('.fallback-initials');
                        if (fallback) fallback.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  <div className={`fallback-initials w-full h-full bg-slate-800 flex items-center justify-center text-lg font-black text-white ${s.studentPhoto ? 'hidden' : 'flex'}`}>
                    {s.fullName ? s.fullName.slice(0, 2) : 'CU'}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-900 text-sm truncate group-hover:text-red-600 transition">
                    {s.fullName}
                  </h4>
                  <p className="text-xs font-mono font-semibold text-slate-500">
                    {s.rollNumber}
                  </p>
                  {(s.group || s.semester) && (
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400">
                      {s.group && <span>{s.group}</span>}
                      {s.group && s.semester && <span>•</span>}
                      {s.semester && <span>Sem {s.semester}</span>}
                    </div>
                  )}
                </div>

                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-red-600 transition shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expanded Photo Lightbox Modal */}
      {selectedPhoto && (
        <div 
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl p-4 border border-white/20"
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-black/60 hover:bg-black text-white transition z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img 
              src={selectedPhoto} 
              alt="Student Full" 
              className="w-full max-h-[75vh] object-contain rounded-2xl" 
            />
            <div className="p-4 text-center text-white">
              <h3 className="font-bold text-base">{result?.fullName}</h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{result?.rollNumber} • Official Chalkpad Photo</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

