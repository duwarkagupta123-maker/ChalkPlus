import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Bell, 
  Search, 
  Filter, 
  Calendar, 
  FileText, 
  Sparkles, 
  ExternalLink, 
  X, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Share2,
  Printer,
  ChevronRight
} from 'lucide-react';

export default function NoticesPage() {
  const { studentData } = useAuth();
  const circulars = studentData?.circulars || [];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeModalNotice, setActiveModalNotice] = useState(null);

  // Compute category counts
  const categoryCounts = useMemo(() => {
    const counts = { All: circulars.length };
    circulars.forEach(c => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return counts;
  }, [circulars]);

  const categories = ['All', 'Seating Plan', 'Datesheet', 'Examination', 'Lab Schedule'];

  // Filtered circulars
  const filteredCirculars = useMemo(() => {
    return circulars.filter(item => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = !searchQuery || 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.noticeId && item.noticeId.includes(searchQuery));
      return matchesCategory && matchesSearch;
    });
  }, [circulars, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-slate-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-200 border border-red-400/30 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-red-300" />
                Chitkara University Bulletin
              </span>
              <span className="text-xs text-slate-300 font-mono">
                {circulars.length} Official Bulletins Available
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              University Circulars & Seating Plans
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Real-time feed of exam schedules, CAT-II datesheets, classroom seating plans, and official university communications.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://cuiet.codebrigade.in/"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/20 flex items-center gap-2"
            >
              <span>Chalkpad Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* 4 Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Circulars</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{circulars.length}</span>
            <span className="text-xs font-bold text-red-600">Active</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Direct from Chalkpad feed</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Seating Plans</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-amber-600">{categoryCounts['Seating Plan'] || 0}</span>
            <span className="text-xs font-bold text-slate-600">Plans</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">CAT-II & Lab exams</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Datesheets</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-blue-600">{categoryCounts['Datesheet'] || 0}</span>
            <span className="text-xs font-bold text-slate-600">Exam Schedules</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Continuous Assessments</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Unread Notices</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-600">
              {circulars.filter(c => c.isUnread).length}
            </span>
            <span className="text-xs font-bold text-emerald-600">New</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Awaiting review</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search seating plans, datesheets..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count = categoryCounts[cat] || 0;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  isSelected
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isSelected ? 'bg-red-800 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Circulars List */}
      <div className="space-y-3">
        {filteredCirculars.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400">
            <FileText className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <h3 className="font-bold text-slate-700 text-base">No Notices Found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No circulars matched your search query "{searchQuery}". Try searching for another keyword or select All categories.
            </p>
          </div>
        ) : (
          filteredCirculars.map((item) => {
            const isSeating = item.category === 'Seating Plan';
            const isDatesheet = item.category === 'Datesheet';

            return (
              <div
                key={item.id}
                onClick={() => setActiveModalNotice(item)}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-red-200 transition cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isSeating 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                        : isDatesheet 
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      {item.category}
                    </span>

                    {item.isUnread && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Unread
                      </span>
                    )}

                    <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.date || 'Recent'}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base group-hover:text-red-600 transition leading-snug">
                    {item.title}
                  </h3>

                  {item.description && item.description !== item.title && (
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <button className="px-3.5 py-1.5 rounded-xl bg-slate-100 group-hover:bg-red-600 group-hover:text-white text-slate-700 text-xs font-bold transition flex items-center gap-1.5 shadow-sm">
                    <span>View Notice</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Notice Detail Modal */}
      {activeModalNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-red-800 to-slate-900 text-white p-6 flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/20 text-white border border-white/20">
                  {activeModalNotice.category}
                </span>
                <h2 className="text-lg sm:text-xl font-black mt-2 leading-tight">
                  {activeModalNotice.title}
                </h2>
                <div className="flex items-center gap-3 text-xs text-slate-300 mt-2 font-mono">
                  <span>Issued: {activeModalNotice.date}</span>
                  {activeModalNotice.noticeId && (
                    <span>• Ref: #{activeModalNotice.noticeId}</span>
                  )}
                </div>
              </div>

              <button
                onClick={() => setActiveModalNotice(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-700 flex-1">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Notice Description</div>
                <p className="text-slate-800 font-medium leading-relaxed">
                  {activeModalNotice.description || activeModalNotice.title}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs space-y-1">
                <div className="font-extrabold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  Examination Notice Directive
                </div>
                <p>
                  All candidates appearing for Continuous Assessment Tests (CAT-II / ST-II) must occupy their designated seating positions at least 15 minutes before the commencement of the exam. Possessing unauthorized materials will result in immediate disqualification.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">University Portal ID</span>
                  <span className="font-mono font-bold text-slate-800">{activeModalNotice.id}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Chalkpad System Stamp</span>
                  <span className="font-mono font-bold text-slate-800">{activeModalNotice.noticeId || 'Live Feed'}</span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Official Chitkara University notice
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-white text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setActiveModalNotice(null)}
                  className="px-4 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

