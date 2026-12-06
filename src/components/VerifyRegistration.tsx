import React, { useState } from 'react';
import { WorkerRecord } from '../types';
import { ShieldCheck, Search, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export const VerifyRegistration: React.FC = () => {
  const [regNo, setRegNo] = useState('');
  const [phoneOrDob, setPhoneOrDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [worker, setWorker] = useState<WorkerRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNo || !phoneOrDob) {
      setErrorMsg('Please enter both your Registration Number and Date of Birth or Phone Number.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setWorker(null);

    try {
      const res = await fetch('/api/workers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationNumber: regNo, phoneOrDob }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Verification failed');
      }

      const data = await res.json();
      setWorker(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Record not found or verification credentials incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 bg-emerald-100 text-[#006A4E] px-3.5 py-1.5 rounded-full text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Consular Record Verification</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Verify Registration Status
          </h1>
          <p className="text-slate-600 text-sm">
            Check your official registration status and view your consular record summary in the national database.
          </p>
        </div>

        {/* Verification Form Card */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <form onSubmit={handleVerify} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Registration Identification Number</label>
              <input
                type="text"
                value={regNo}
                onChange={e => setRegNo(e.target.value)}
                placeholder="e.g. NWSA-2026-000001"
                className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth (YYYY-MM-DD) OR Phone Number</label>
              <input
                type="text"
                value={phoneOrDob}
                onChange={e => setPhoneOrDob(e.target.value)}
                placeholder="e.g. 1988-05-14 or +966 50..."
                className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
              />
            </div>

            {errorMsg && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-center space-x-3 text-red-700 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#006A4E] hover:bg-[#00553E] text-white font-bold py-3.5 rounded-xl shadow transition-all flex items-center justify-center text-sm disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying Record...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" /> Verify Registration
                </>
              )}
            </button>
          </form>

          {/* Result View */}
          {worker && (
            <div className="mt-8 pt-8 border-t border-slate-200 space-y-6 animate-fadeIn">
              <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-[#006A4E]">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    <span className="font-bold text-base">Record Verified Successfully</span>
                  </div>
                  <span className="bg-emerald-600 text-white text-xs px-3 py-1 rounded-full font-bold">
                    {worker.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div><strong className="text-slate-600">Registration ID:</strong> <span className="font-mono font-bold text-slate-900">{worker.id}</span></div>
                  <div><strong className="text-slate-600">Full Name:</strong> {worker.personal.surname} {worker.personal.firstName} {worker.personal.otherNames}</div>
                  <div><strong className="text-slate-600">State of Origin:</strong> {worker.personal.stateOfOrigin} State</div>
                  <div><strong className="text-slate-600">Saudi City:</strong> {worker.contact.city} ({worker.contact.region})</div>
                  <div><strong className="text-slate-600">Occupation:</strong> {worker.employment.occupation}</div>
                  <div><strong className="text-slate-600">Registration Date:</strong> {worker.registrationDate}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
