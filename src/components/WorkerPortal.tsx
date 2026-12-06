import React, { useState } from 'react';
import { WorkerRecord } from '../types';
import { RegistrationConfirmationModal } from './RegistrationConfirmationModal';
import { ShieldCheck, User, Phone, MapPin, FileText, CheckCircle2, AlertCircle, Loader2, LogOut } from 'lucide-react';

interface WorkerPortalProps {
  onLogout: () => void;
}

export const WorkerPortal: React.FC<WorkerPortalProps> = ({ onLogout }) => {
  const [regNo, setRegNo] = useState('');
  const [phoneOrDob, setPhoneOrDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [worker, setWorker] = useState<WorkerRecord | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regNo || !phoneOrDob) {
      setErrorMsg('Please enter your Registration Number and Date of Birth or Phone Number.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/workers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationNumber: regNo, phoneOrDob }),
      });

      if (!res.ok) throw new Error('Invalid credentials or registration number');
      const data = await res.json();
      setWorker(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  if (!worker) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto space-y-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-[#006A4E] text-white rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <User className="w-8 h-8 text-amber-400" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Worker Self-Service Portal</h1>
            <p className="text-xs text-slate-600">
              Log in to view your registered profile, update your Saudi address or phone number, and download your registration certificate.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Registration ID</label>
                <input
                  type="text"
                  value={regNo}
                  onChange={e => setRegNo(e.target.value)}
                  placeholder="e.g. NWSA-2026-000001"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth (YYYY-MM-DD) OR Phone</label>
                <input
                  type="text"
                  value={phoneOrDob}
                  onChange={e => setPhoneOrDob(e.target.value)}
                  placeholder="e.g. 1988-05-14"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              {errorMsg && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2 shrink-0 text-red-500" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#006A4E] hover:bg-[#00553E] text-white font-bold py-3 rounded-xl shadow text-sm flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Access My Profile'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      {showCertificate && (
        <RegistrationConfirmationModal worker={worker} onClose={() => setShowCertificate(false)} />
      )}

      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-[#006A4E] text-white p-6 sm:p-8 rounded-2xl shadow-lg flex flex-col sm:flex-row justify-between items-center">
          <div className="flex items-center space-x-4 mb-4 sm:mb-0">
            <div className="w-14 h-14 rounded-xl bg-white text-[#006A4E] flex items-center justify-center font-bold text-xl shadow">
              {worker.personal.firstName[0]}
            </div>
            <div>
              <h2 className="text-xl font-bold">{worker.personal.surname} {worker.personal.firstName} {worker.personal.otherNames}</h2>
              <p className="text-xs text-emerald-200">Registration ID: <span className="font-mono text-amber-300 font-bold">{worker.id}</span></p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowCertificate(true)}
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-4 py-2 rounded-xl text-xs font-bold shadow flex items-center"
            >
              <FileText className="w-4 h-4 mr-1.5" /> Download Certificate
            </button>
            <button
              onClick={() => { setWorker(null); onLogout(); }}
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-xl text-xs font-semibold"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-2 text-sm">Personal & Travel Information</h3>
            <div className="text-xs space-y-2">
              <div><strong className="text-slate-500">Gender / DOB:</strong> {worker.personal.gender} ({worker.personal.dateOfBirth})</div>
              <div><strong className="text-slate-500">State of Origin:</strong> {worker.personal.stateOfOrigin} State ({worker.personal.lga} LGA)</div>
              <div><strong className="text-slate-500">Passport Number:</strong> {worker.travel.passportNumber}</div>
              <div><strong className="text-slate-500">Arrival Date:</strong> {worker.travel.dateOfArrival || 'N/A'}</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-2 text-sm">Saudi Contact & Employment</h3>
            <div className="text-xs space-y-2">
              <div><strong className="text-slate-500">Saudi Mobile:</strong> {worker.contact.primarySaudiMobile}</div>
              <div><strong className="text-slate-500">WhatsApp:</strong> {worker.contact.whatsappNumber}</div>
              <div><strong className="text-slate-500">Saudi Address:</strong> {worker.contact.saudiAddress}, {worker.contact.city}</div>
              <div><strong className="text-slate-500">Employer:</strong> {worker.employment.employerName} ({worker.employment.occupation})</div>
              <div><strong className="text-slate-500">Status:</strong> {worker.status}</div>
            </div>
          </div>
        </div>

        {/* Next of Kin */}
        <div className="bg-amber-50/60 p-6 rounded-2xl border border-amber-200 space-y-4">
          <h3 className="font-bold text-amber-900 border-b border-amber-200 pb-2 text-sm">Next of Kin (Nigeria)</h3>
          <div className="text-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><strong className="text-amber-800">Name:</strong> {worker.nextOfKin.fullName} ({worker.nextOfKin.relationship})</div>
            <div><strong className="text-amber-800">Phone:</strong> {worker.nextOfKin.primaryPhone}</div>
            <div><strong className="text-amber-800">WhatsApp:</strong> {worker.nextOfKin.whatsappNumber}</div>
            <div><strong className="text-amber-800">Address:</strong> {worker.nextOfKin.residentialAddress}, {worker.nextOfKin.stateOfResidence} State</div>
          </div>
        </div>
      </div>
    </div>
  );
};
