import React, { useState } from 'react';
import { 
  RefreshCw, 
  Code, 
  Check, 
  AlertCircle, 
  ExternalLink,
  ClipboardCheck,
  Zap,
  Download
} from 'lucide-react';
import { emptyStudentData } from '../data/mockData';

export default function ChalkpadSyncModal({ isOpen, onClose, student, setStudent }) {
  if (!isOpen) return null;

  const [htmlInput, setHtmlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Parse HTML
  const handleParseHtml = async () => {
    if (!htmlInput.trim()) return;
    setIsLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/chalkpad/sync-real-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rollNumber: student?.profile?.rollNumber || 'STUDENT',
          html: htmlInput 
        })
      });
      const data = await res.json();

      if (data.success && data.studentData) {
        setStudent(data.studentData);
        setMessage({
          type: 'success',
          text: `Successfully imported ${data.studentData.attendance?.length || 0} real courses from your Chalkpad HTML!`
        });
      } else {
        setMessage({
          type: 'error',
          text: data.error || 'Could not extract attendance rows. Please ensure you copied the table from cuiet.codebrigade.in.'
        });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: 'Error parsing HTML: ' + err.message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(student, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `cuiet_chalkpad_${student?.profile?.rollNumber || 'real_data'}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center font-bold text-white shadow-md">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base">Chalkpad Real Data Synchronizer</h3>
              <p className="text-xs text-slate-400">Sync with your cuiet.codebrigade.in courses</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xl font-bold p-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        {/* Message Banner */}
        {message && (
          <div className={`mx-6 mt-4 p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
            message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
            <p className="font-bold text-slate-900 flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-red-600" />
              Copy & Paste your real attendance table:
            </p>
            <ol className="list-decimal list-inside space-y-1 pl-1">
              <li>Log in to <a href="https://cuiet.codebrigade.in/" target="_blank" rel="noreferrer" className="text-red-600 font-bold underline">cuiet.codebrigade.in</a> and open <strong>Display Attendance</strong>.</li>
              <li>Press <kbd className="px-1.5 py-0.5 bg-white border rounded font-mono font-bold">Ctrl+A</kbd> to copy the table from your screen.</li>
              <li>Paste it below and click <strong>Extract & Save Real Data</strong>!</li>
            </ol>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Paste Attendance Table HTML:
            </label>
            <textarea
              rows="6"
              placeholder="Paste <table id='masterGridTable'>...</table> or inner table from cuiet.codebrigade.in..."
              value={htmlInput}
              onChange={e => setHtmlInput(e.target.value)}
              className="w-full text-xs font-mono p-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500"
            ></textarea>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleParseHtml}
              disabled={isLoading || !htmlInput.trim()}
              className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold transition shadow flex items-center justify-center gap-1.5"
            >
              <Zap className="w-4 h-4" />
              <span>{isLoading ? 'Extracting...' : 'Extract & Save Real Data'}</span>
            </button>
            <button
              onClick={handleExportJson}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition border border-slate-200 flex items-center gap-1.5"
              title="Download backup"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-mono">
            {student?.profile?.rollNumber || 'CUIET'}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
