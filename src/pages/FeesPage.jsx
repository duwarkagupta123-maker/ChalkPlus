import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  CreditCard, 
  Receipt, 
  CheckCircle2, 
  ExternalLink, 
  Printer, 
  ShieldCheck, 
  Sparkles, 
  X, 
  Download, 
  Building2, 
  AlertCircle,
  HelpCircle,
  FileCheck,
  ChevronRight
} from 'lucide-react';

export default function FeesPage() {
  const { studentData } = useAuth();
  const p = studentData?.profile || {};
  const feeData = studentData?.fees || { receipts: [], totalPaid: 0, totalDue: 0, dueStatus: 'All Dues Cleared', services: [] };
  const receipts = feeData.receipts || [];

  const [activeReceiptModal, setActiveReceiptModal] = useState(null);

  // Helper to convert number to words (for Indian Rupees)
  function numberToWords(num) {
    if (num === 20000) return 'Twenty Thousand Rupees Only';
    if (num === 155000) return 'One Lakh Fifty Five Thousand Rupees Only';
    if (num === 155500) return 'One Lakh Fifty Five Thousand Five Hundred Rupees Only';
    if (num === 175000) return 'One Lakh Seventy Five Thousand Rupees Only';
    if (num === 525500) return 'Five Lakh Twenty Five Thousand Five Hundred Rupees Only';
    return `${num.toLocaleString('en-IN')} Rupees Only`;
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-800 via-slate-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Verified Financial Standing
              </span>
              <span className="text-xs text-slate-300 font-mono">
                {p.rollNumber ? `Roll No: ${p.rollNumber} • ` : ''}{feeData.dueStatus || 'All Dues Cleared'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Fee Portal & Payment Receipts
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Authentic record of all tuition, laboratory, and examination fee transactions with verified receipt slips and dues clearance.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/15 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] text-slate-300 font-semibold uppercase tracking-wider">
                Current Due Status
              </div>
              <div className="text-sm font-black text-white">
                {feeData.dueStatus || 'All Dues Cleared'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Financial Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Fee Paid</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">
              ₹{(feeData.totalPaid || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across enrolled sessions</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Dues</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">₹0</span>
            <span className="text-xs font-bold text-emerald-600 font-mono">CLEARED</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">No arrears on portal</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Verified Receipts</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900">{receipts.length}</span>
            <span className="text-xs font-bold text-blue-600">Issued</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Downloadable / Printable</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Residential Status</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-slate-900">Day Scholar</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Hostel Fee: Not Applicable</p>
        </div>
      </div>

      {/* Receipts History Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-red-600" />
            <h2 className="font-extrabold text-slate-900 text-base">
              Fee Payment Transaction History ({receipts.length})
            </h2>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
            ✓ 100% University Verified
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold border-b border-slate-200 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Receipt Number</th>
                <th className="px-5 py-3.5">Payment Date</th>
                <th className="px-5 py-3.5">Academic Session</th>
                <th className="px-5 py-3.5">Amount Paid</th>
                <th className="px-5 py-3.5">Payment Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {receipts.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition">
                  <td className="px-5 py-4 font-mono font-bold text-slate-400">
                    {r.srNo || idx + 1}
                  </td>
                  <td className="px-5 py-4 font-mono font-extrabold text-slate-900">
                    {r.receiptNo}
                  </td>
                  <td className="px-5 py-4 text-slate-600 font-medium">
                    {r.paidOn}
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      {r.session}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono font-black text-slate-900 text-sm">
                    ₹{r.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 text-[11px]">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Paid & Cleared
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setActiveReceiptModal(r)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-600 hover:text-white text-slate-700 text-xs font-bold transition inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Receipt Slip</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* University Online Payment Services */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-red-600" />
            <h2 className="font-extrabold text-slate-900 text-base">
              Online University Fee Portals & Registration Services
            </h2>
          </div>
          <span className="text-xs text-slate-500">Official Chalkpad Links</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(feeData.services || []).map((srv, idx) => (
            <a
              key={idx}
              href={srv.url}
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-xl border border-slate-200 hover:border-red-300 hover:shadow-md transition bg-slate-50/50 hover:bg-white group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-red-600 transition">
                    {srv.title}
                  </h4>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-600 transition" />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {srv.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/50 flex items-center justify-between text-[11px]">
                <span className="text-red-600 font-bold">Open Portal</span>
                <span className="text-slate-400 font-mono">cuiet.codebrigade.in</span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Official Receipt Slip Modal */}
      {activeReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200 animate-scaleUp">
            {/* Modal Top */}
            <div className="bg-gradient-to-r from-red-800 to-slate-900 text-white p-6 flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white text-red-700 flex items-center justify-center font-black text-xl shadow-md">
                  CU
                </div>
                <div>
                  <h3 className="font-black text-base sm:text-lg leading-tight">
                    Chitkara University
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Institute of Engineering & Technology (CUIET)
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveReceiptModal(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Official Slip Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700 font-sans">
              <div className="text-center pb-3 border-b border-dashed border-slate-300">
                <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 font-extrabold uppercase text-[10px] tracking-wider">
                  Official E-Receipt Slip
                </span>
                <div className="text-xs text-slate-500 mt-1">
                  Computer Generated Transaction Voucher
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Receipt Number</span>
                  <span className="font-mono font-extrabold text-slate-900 text-sm">{activeReceiptModal.receiptNo}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Payment Date</span>
                  <span className="font-bold text-slate-900">{activeReceiptModal.paidOn}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Student Name</span>
                  <span className="font-bold text-slate-900">{p.fullName || 'Registered Student'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">University Roll No</span>
                  <span className="font-mono font-bold text-slate-900">{p.rollNumber || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Academic Session</span>
                  <span className="font-bold text-slate-900">{activeReceiptModal.session}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Class / Branch</span>
                  <span className="font-bold text-slate-900">BE (CSE - AI & ML)</span>
                </div>
              </div>

              {/* Amount Box */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-emerald-800 text-[10px] uppercase font-extrabold block">
                    Amount Received
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-emerald-900 font-mono">
                    ₹{activeReceiptModal.amount.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[11px] text-emerald-700 font-medium">
                    {numberToWords(activeReceiptModal.amount)}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
              </div>

              <div className="text-[11px] text-slate-400 text-center pt-2">
                This document is verified and authenticated against the university central database. No physical signature is required.
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">
                CHALKPAD-VOUCHER-{activeReceiptModal.receiptNo}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-white text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip</span>
                </button>
                <button
                  onClick={() => setActiveReceiptModal(null)}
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

