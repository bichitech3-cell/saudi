import React, { useState } from 'react';
import { ReturneeRecord } from '../types';
import { fetchAdminDashboardData, updateReturneeRecord } from '../utils/api';
import { EditReturneeModal } from './EditReturneeModal';
import { ShieldCheck, Search, CheckCircle2, AlertCircle, Loader2, Pencil, Printer, ArrowLeft } from 'lucide-react';

interface ReturneeSelfServiceProps {
  onBackToHome: () => void;
}

export const ReturneeSelfService: React.FC<ReturneeSelfServiceProps> = ({ onBackToHome }) => {
  const [returneeId, setReturneeId] = useState('');
  const [passportOrName, setPassportOrName] = useState('');
  const [loading, setLoading] = useState(false);
  const [returnee, setReturnee] = useState<ReturneeRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [editing, setEditing] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returneeId.trim() || !passportOrName.trim()) {
      setErrorMsg('Please enter your Returnee ID and Passport Number or Surname.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setReturnee(null);

    try {
      const data = await fetchAdminDashboardData();
      const queryId = returneeId.trim().toLowerCase();
      const qPassOrName = passportOrName.trim().toLowerCase();

      const found = data.returnees.find(r => {
        if (r.id.toLowerCase() !== queryId) return false;
        const pass = (r.passportNumber || r.saudiHistory?.passportNumber || '').toLowerCase();
        const sur = (r.personal?.surname || '').toLowerCase();
        const first = (r.personal?.firstName || '').toLowerCase();
        return pass.includes(qPassOrName) || sur.includes(qPassOrName) || first.includes(qPassOrName);
      });

      if (found) {
        setReturnee(found);
      } else {
        setErrorMsg('Record not found. Please verify your Returnee ID and Passport Number / Surname.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Lookup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      {editing && returnee && (
        <EditReturneeModal
          returnee={returnee}
          isOpen={editing}
          onClose={() => setEditing(false)}
          onSave={updated => {
            setReturnee(updated);
            setEditing(false);
          }}
        />
      )}

      <div className="max-w-xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="text-xs text-slate-500 font-mono">
            Returned Citizens Portal
          </div>
        </div>

        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl shadow-xl text-white p-6 sm:p-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600/60 rounded-full text-emerald-100 text-xs font-semibold mb-3 tracking-wide uppercase border border-emerald-400/30">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            Self-Service Edit Portal
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            View & Edit Your Returnee Record
          </h1>
          <p className="mt-2 text-xs text-emerald-100/90 leading-relaxed">
            Enter your Returnee ID and Passport Number or Surname below to access, correct, and resubmit your registered information.
          </p>
        </div>

        {!returnee ? (
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
            <form onSubmit={handleLookup} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Returnee ID Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={returneeId}
                  onChange={e => setReturneeId(e.target.value)}
                  placeholder="e.g. NWSA-RET-2026-000001"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 font-mono font-bold uppercase focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Passport Number OR Surname <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={passportOrName}
                  onChange={e => setPassportOrName(e.target.value)}
                  placeholder="e.g. A01234567 or Ibrahim"
                  className="w-full px-3.5 py-3 rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {errorMsg && (
                <div className="bg-red-50 border-l-4 border-red-500 p-3.5 rounded-xl flex items-start gap-2 text-red-800 font-medium">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Looking up record...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" /> Find My Record
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <span className="font-bold text-sm">Record Found Successfully</span>
              </div>
              <button
                onClick={() => setReturnee(null)}
                className="text-xs text-slate-500 hover:text-slate-800 underline font-medium cursor-pointer"
              >
                Search Another
              </button>
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between shadow-inner">
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Returnee ID Number
                </div>
                <div className="text-xl font-mono font-black text-emerald-400 tracking-wider">
                  {returnee.id}
                </div>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit & Resubmit
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2.5">
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500">Citizen Name:</span>
                <span className="font-bold text-slate-900">
                  {returnee.personal?.surname} {returnee.personal?.firstName} {returnee.personal?.otherNames || ''}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500">Gender:</span>
                <span className="font-semibold text-slate-800">{returnee.personal?.gender}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                <span className="text-slate-500">Passport Number:</span>
                <span className="font-mono font-bold text-emerald-700">
                  {returnee.passportNumber || returnee.saudiHistory?.passportNumber || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Registration Date:</span>
                <span className="font-medium text-slate-700">{returnee.registrationDate}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handlePrint}
                className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Slip
              </button>
              <button
                onClick={() => setEditing(true)}
                className="flex-1 py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" /> Correct Mistake & Resubmit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
