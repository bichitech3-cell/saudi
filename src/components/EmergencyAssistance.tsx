import React, { useState } from 'react';
import { PhoneCall, ShieldAlert, AlertTriangle, CheckCircle2, Loader2, MapPin, Send } from 'lucide-react';

export const EmergencyAssistance: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    workerId: '',
    workerName: '',
    category: 'Missing Person',
    location: 'Riyadh',
    description: '',
    reportingPersonName: '',
    reportingPersonContact: '',
    nextOfKinContact: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!form.workerName.trim() || !form.description.trim() || !form.reportingPersonContact.trim()) {
      setErrorMsg('Please complete all required incident report fields (Worker Name, Description, Your Phone/WhatsApp).');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error('Failed to submit incident report');
      setSubmitted(true);
      setForm({
        workerId: '',
        workerName: '',
        category: 'Missing Person',
        location: 'Riyadh',
        description: '',
        reportingPersonName: '',
        reportingPersonContact: '',
        nextOfKinContact: '',
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Error submitting report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 bg-red-100 text-red-700 px-3.5 py-1.5 rounded-full text-xs font-bold">
            <ShieldAlert className="w-4 h-4" />
            <span>24/7 National Welfare Emergency Response</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Emergency Assistance & Incident Reporting
          </h1>
          <p className="text-slate-600 text-sm max-w-2xl mx-auto">
            If you or a Nigerian citizen in Saudi Arabia is facing a critical emergency, detention, workplace abuse, hospitalisation, or distress, contact our emergency desk immediately or submit an incident report.
          </p>
        </div>

        {/* Emergency Hotlines Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-red-900 to-red-950 text-white p-8 rounded-2xl shadow-lg border border-red-800 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-red-600 flex items-center justify-center text-white">
                <PhoneCall className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">National Welfare Office - Riyadh</h3>
                <p className="text-xs text-red-200">Central & Northern Province Emergency Desk</p>
              </div>
            </div>
            <div className="pt-2 text-xl sm:text-2xl font-black font-mono text-amber-300">
              +966 11 454 2888
            </div>
            <p className="text-xs text-red-200 leading-relaxed">
              Available 24 hours for urgent welfare protection, death notifications, arrests, and critical hospitalisation cases in Riyadh and surrounding regions.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#004D38] to-[#002B1D] text-white p-8 rounded-2xl shadow-lg border border-[#006A4E] space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-[#006A4E] flex items-center justify-center text-amber-300">
                <PhoneCall className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">National Welfare Office - Jeddah</h3>
                <p className="text-xs text-emerald-200">Western Province Welfare Desk</p>
              </div>
            </div>
            <div className="pt-2 text-xl sm:text-2xl font-black font-mono text-amber-300">
              +966 12 667 0751
            </div>
            <p className="text-xs text-emerald-200 leading-relaxed">
              Serving citizens in Makkah, Madinah, Jeddah, Taif, and Yanbu for welfare assistance, documentation support, and emergency repatriation.
            </p>
          </div>
        </div>

        {/* Incident Reporting Form */}
        <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-slate-200 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center">
              <AlertTriangle className="w-5 h-5 text-amber-500 mr-2" /> Report a Welfare Incident or Emergency
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Submit details of an incident involving a Nigerian worker. Consular officers review reports within 2 hours.
            </p>
          </div>

          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 p-8 rounded-2xl text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Incident Report Submitted Successfully</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Your report has been logged into the emergency response queue. A consular welfare officer has been alerted and will follow up promptly.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="bg-[#006A4E] text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow"
              >
                Submit Another Report
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Worker's Full Name *</label>
                  <input
                    type="text"
                    value={form.workerName}
                    onChange={e => setForm(prev => ({ ...prev, workerName: e.target.value }))}
                    placeholder="Full name of worker"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Registration Number (If known)</label>
                  <input
                    type="text"
                    value={form.workerId}
                    onChange={e => setForm(prev => ({ ...prev, workerId: e.target.value }))}
                    placeholder="e.g. NWSA-2026-000003"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Incident Category *</label>
                  <select
                    value={form.category}
                    onChange={e => setForm(prev => ({ ...prev, category: e.target.value as any }))}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  >
                    <option value="Missing Person">Missing Person</option>
                    <option value="Death">Death / Fatal Accident</option>
                    <option value="Hospitalisation">Hospitalisation / Serious Illness</option>
                    <option value="Arrest or Detention">Arrest or Detention</option>
                    <option value="Workplace Abuse">Workplace Abuse</option>
                    <option value="Unpaid Salary">Unpaid Salary / Contract Dispute</option>
                    <option value="Abandoned Worker">Abandoned Worker</option>
                    <option value="Repatriation">Repatriation Request</option>
                    <option value="Other Welfare Issues">Other Welfare Issues</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Location in Saudi Arabia *</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="City / District / Hospital"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Description of Incident *</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Provide comprehensive details about the situation, dates, employer, and immediate danger..."
                  rows={4}
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Name (Reporter) *</label>
                  <input
                    type="text"
                    value={form.reportingPersonName}
                    onChange={e => setForm(prev => ({ ...prev, reportingPersonName: e.target.value }))}
                    placeholder="Full name"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Phone / WhatsApp *</label>
                  <input
                    type="text"
                    value={form.reportingPersonContact}
                    onChange={e => setForm(prev => ({ ...prev, reportingPersonContact: e.target.value }))}
                    placeholder="+234 or +966..."
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Next of Kin Contact in Nigeria</label>
                  <input
                    type="text"
                    value={form.nextOfKinContact}
                    onChange={e => setForm(prev => ({ ...prev, nextOfKinContact: e.target.value }))}
                    placeholder="Name & Phone"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="bg-red-50 text-red-700 p-3 rounded-lg text-xs">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3.5 rounded-xl shadow transition-all flex items-center justify-center text-sm disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting Report...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" /> Submit Emergency Incident Report
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
