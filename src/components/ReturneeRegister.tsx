import React, { useState } from 'react';
import { ReturneeRecord } from '../types';
import { registerReturnee } from '../utils/api';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  ArrowLeft,
  Printer,
  Copy,
  Check,
  Sparkles,
  CreditCard,
  Users
} from 'lucide-react';

interface ReturneeRegisterProps {
  onBackToHome: () => void;
}

export const ReturneeRegister: React.FC<ReturneeRegisterProps> = ({ onBackToHome }) => {
  const [formData, setFormData] = useState({
    gender: 'Male' as 'Male' | 'Female',
    surname: '',
    firstName: '',
    otherNames: '',
    passportNumber: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registeredReturnee, setRegisteredReturnee] = useState<ReturneeRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);

    // Validation
    if (!formData.surname.trim() || !formData.firstName.trim()) {
      setErrorMsg('Please enter both Surname and First Name.');
      return;
    }
    if (!formData.passportNumber.trim()) {
      setErrorMsg('Please enter your Passport Number (Lambar Fasfo).');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        gender: formData.gender,
        surname: formData.surname.trim(),
        firstName: formData.firstName.trim(),
        otherNames: formData.otherNames.trim(),
        passportNumber: formData.passportNumber.trim().toUpperCase(),
      };

      const result = await registerReturnee(payload);
      setRegisteredReturnee(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyId = () => {
    if (registeredReturnee?.id) {
      navigator.clipboard.writeText(registeredReturnee.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrintSlip = () => {
    window.print();
  };

  const handleResetForm = () => {
    setRegisteredReturnee(null);
    setFormData({
      gender: 'Male',
      surname: '',
      firstName: '',
      otherNames: '',
      passportNumber: '',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Navigation back */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="text-xs text-slate-500 font-mono">
            Federal Republic of Nigeria • Saudi Returnee Portal
          </div>
        </div>

        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 rounded-2xl shadow-xl text-white p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 opacity-10 pointer-events-none">
            <ShieldCheck className="w-80 h-80" />
          </div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600/60 rounded-full text-emerald-100 text-xs font-semibold mb-3 tracking-wide uppercase border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Returned Citizens Registration
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Registration for Nigerians Returned from Saudi Arabia
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Please enter your full name and passport number below. Open for both male and female citizens who returned from the Kingdom of Saudi Arabia.
            </p>
          </div>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-red-900">Registration Blocked</h4>
              <p className="text-xs text-red-700 mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* The Simplified Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          {/* Gender Selection: Men & Females */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Gender (Jinsi) — Male or Female <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, gender: 'Male' })}
                className={`py-3 px-4 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  formData.gender === 'Male'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Users className="w-4 h-4 text-emerald-700" />
                Male (Namiji)
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, gender: 'Female' })}
                className={`py-3 px-4 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                  formData.gender === 'Female'
                    ? 'border-pink-600 bg-pink-50 text-pink-900 shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Users className="w-4 h-4 text-pink-700" />
                Female (Mace)
              </button>
            </div>
          </div>

          {/* Names */}
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Surname (Sunan Iyali) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={formData.surname}
                  onChange={e => setFormData({ ...formData, surname: e.target.value })}
                  placeholder="e.g. Ibrahim"
                  className="w-full pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-semibold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                First Name (Sunan Farko) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="e.g. Idris"
                  className="w-full pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-semibold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Other Names (Sauran Suna) <span className="text-slate-400 text-[10px] font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={formData.otherNames}
                  onChange={e => setFormData({ ...formData, otherNames: e.target.value })}
                  placeholder="e.g. Bello"
                  className="w-full pl-10 pr-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-semibold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Passport Number */}
            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Passport Number (Lambar Fasfo) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={formData.passportNumber}
                  onChange={e => setFormData({ ...formData, passportNumber: e.target.value })}
                  placeholder="e.g. A01234567 or B98765432"
                  className="w-full pl-10 pr-3.5 py-3 bg-emerald-50/40 border border-emerald-300 rounded-xl text-sm text-slate-900 font-mono font-bold tracking-wider uppercase focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Enter your Nigerian passport number used during travel.</p>
            </div>
          </div>

          {/* Inline Error Box right above Submit button */}
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-600 p-3.5 rounded-xl flex items-start gap-3 text-red-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              Information is stored securely in the national database.
            </span>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Record...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Submit Registration (Tura)
                </>
              )}
            </button>
          </div>
        </form>

        {/* Confirmation Modal */}
        {registeredReturnee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-emerald-100 my-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 ring-8 ring-emerald-50">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full uppercase tracking-wider mb-2 border border-emerald-200">
                  Record Saved Successfully
                </div>
                <h2 className="text-2xl font-black text-slate-900">
                  Registration Complete!
                </h2>
                <p className="text-slate-600 text-xs sm:text-sm mt-1">
                  An karɓi bayanan ku cikin nasara.
                </p>
              </div>

              {/* ID Badge */}
              <div className="mt-6 bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between shadow-inner">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Official Returnee ID Number
                  </div>
                  <div className="text-xl sm:text-2xl font-mono font-black text-emerald-400 tracking-wider">
                    {registeredReturnee.id}
                  </div>
                </div>
                <button
                  onClick={handleCopyId}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-300" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </div>

              {/* Details Summary */}
              <div className="mt-5 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2.5">
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Citizen Name:</span>
                  <span className="font-bold text-slate-900">
                    {registeredReturnee.personal.surname} {registeredReturnee.personal.firstName} {registeredReturnee.personal.otherNames || ''}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Gender:</span>
                  <span className="font-semibold text-slate-800">
                    {registeredReturnee.personal.gender}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Passport Number:</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {registeredReturnee.passportNumber || registeredReturnee.saudiHistory?.passportNumber || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date Registered:</span>
                  <span className="font-medium text-slate-700">
                    {registeredReturnee.registrationDate}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handlePrintSlip}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print Confirmation Slip
                </button>
                <button
                  onClick={onBackToHome}
                  className="flex-1 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Home Page
                </button>
              </div>

              <div className="mt-4 text-center">
                <button
                  onClick={handleResetForm}
                  className="text-xs text-slate-500 hover:text-emerald-700 underline font-medium cursor-pointer"
                >
                  Register Another Returned Citizen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
