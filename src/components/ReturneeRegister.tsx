import React, { useState } from 'react';
import { ReturneeRecord } from '../types';
import { registerReturnee } from '../utils/api';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  User,
  Phone,
  MapPin,
  Briefcase,
  HeartHandshake,
  ArrowLeft,
  Printer,
  Copy,
  Check,
  Building,
  Calendar,
  Sparkles,
  HelpCircle,
  Share2
} from 'lucide-react';

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
];

const POPULAR_SAUDI_CITIES = [
  'Jeddah',
  'Riyadh',
  'Makkah',
  'Madinah',
  'Dammam',
  'Al-Khobar',
  'Taif',
  'Tabuk',
  'Abha',
  'Jazan',
  'Najran',
  'Yanbu',
  'Hail',
  'Al-Jouf',
  'Buraidah / Qassim',
  'Other City'
];

const RETURN_YEARS = [
  '2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2015 - 2017', 'Before 2015'
];

const SUPPORT_OPTIONS = [
  'Job Placement / Employment Assistance',
  'Small Business Capital / Grant or Soft Loan',
  'Vocational Skill Acquisition & Certified Training',
  'Recovery of Unpaid Saudi Salaries or End-of-Service Benefits',
  'Legal or Consular Documentation Assistance',
  'Medical or Health Welfare Assistance',
  'Educational Sponsorship / Children Schooling Support',
  'General Reintegration & Community Contact'
];

interface ReturneeRegisterProps {
  onBackToHome: () => void;
}

export const ReturneeRegister: React.FC<ReturneeRegisterProps> = ({ onBackToHome }) => {
  const [formData, setFormData] = useState({
    // Personal & Nigerian Contact
    surname: '',
    firstName: '',
    otherNames: '',
    gender: 'Male' as 'Male' | 'Female',
    dateOfBirth: '',
    stateOfOrigin: '',
    lga: '',
    town: '',
    phone: '',
    whatsapp: '',
    whatsappSameAsPhone: true,
    email: '',
    currentResidenceState: '',
    currentAddress: '',

    // Saudi History
    passportNumber: '',
    saudiCity: '',
    customSaudiCity: '',
    occupationInSaudi: '',
    yearReturned: '2026',
    durationInSaudi: '',
    hasPendingClaims: false,
    pendingClaimsDescription: '',

    // Reintegration & Skills
    currentEmploymentStatus: 'Unemployed' as 'Unemployed' | 'Employed' | 'Self-employed / Business' | 'Seeking Training',
    skillsOrTrade: '',
    supportNeeded: SUPPORT_OPTIONS[0],
    notes: '',

    // Next of Kin
    nextOfKinName: '',
    nextOfKinRelationship: '',
    nextOfKinPhone: '',
    nextOfKinAddress: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registeredReturnee, setRegisteredReturnee] = useState<ReturneeRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormData(prev => ({
      ...prev,
      phone: val,
      whatsapp: prev.whatsappSameAsPhone ? val : prev.whatsapp,
    }));
  };

  const handleWhatsappToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isSame = e.target.checked;
    setFormData(prev => ({
      ...prev,
      whatsappSameAsPhone: isSame,
      whatsapp: isSame ? prev.phone : prev.whatsapp,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validation
    if (!formData.surname.trim() || !formData.firstName.trim()) {
      setErrorMsg('Please enter both your Surname and First Name.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.phone.trim()) {
      setErrorMsg('Please enter your active Nigerian Phone Number so we can reach you.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.currentResidenceState) {
      setErrorMsg('Please select the Nigerian State where you currently reside.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!formData.saudiCity) {
      setErrorMsg('Please select the Saudi city where you lived or worked.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);

    try {
      const city = formData.saudiCity === 'Other City' ? (formData.customSaudiCity || 'Other') : formData.saudiCity;
      const payload = {
        personal: {
          surname: formData.surname.trim(),
          firstName: formData.firstName.trim(),
          otherNames: formData.otherNames.trim(),
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth,
          stateOfOrigin: formData.stateOfOrigin,
          lga: formData.lga.trim(),
          town: formData.town.trim(),
          phone: formData.phone.trim(),
          whatsapp: formData.whatsappSameAsPhone ? formData.phone.trim() : formData.whatsapp.trim(),
          email: formData.email.trim(),
          currentResidenceState: formData.currentResidenceState,
          currentAddress: formData.currentAddress.trim(),
        },
        saudiHistory: {
          passportNumber: formData.passportNumber.trim(),
          saudiCity: city,
          occupationInSaudi: formData.occupationInSaudi.trim(),
          yearReturned: formData.yearReturned,
          durationInSaudi: formData.durationInSaudi.trim(),
          hasPendingClaims: formData.hasPendingClaims,
          pendingClaimsDescription: formData.pendingClaimsDescription.trim(),
        },
        reintegration: {
          currentEmploymentStatus: formData.currentEmploymentStatus,
          skillsOrTrade: formData.skillsOrTrade.trim(),
          supportNeeded: formData.supportNeeded,
          notes: formData.notes.trim(),
        },
        nextOfKin: {
          fullName: formData.nextOfKinName.trim(),
          relationship: formData.nextOfKinRelationship.trim(),
          phone: formData.nextOfKinPhone.trim(),
          address: formData.nextOfKinAddress.trim(),
        },
      };

      const result = await registerReturnee(payload);
      setRegisteredReturnee(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit registration. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
      surname: '',
      firstName: '',
      otherNames: '',
      gender: 'Male',
      dateOfBirth: '',
      stateOfOrigin: '',
      lga: '',
      town: '',
      phone: '',
      whatsapp: '',
      whatsappSameAsPhone: true,
      email: '',
      currentResidenceState: '',
      currentAddress: '',
      passportNumber: '',
      saudiCity: '',
      customSaudiCity: '',
      occupationInSaudi: '',
      yearReturned: '2026',
      durationInSaudi: '',
      hasPendingClaims: false,
      pendingClaimsDescription: '',
      currentEmploymentStatus: 'Unemployed',
      skillsOrTrade: '',
      supportNeeded: SUPPORT_OPTIONS[0],
      notes: '',
      nextOfKinName: '',
      nextOfKinRelationship: '',
      nextOfKinPhone: '',
      nextOfKinAddress: '',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Navigation back */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="text-xs text-slate-500 font-mono">
            Federal Republic of Nigeria • Diaspora & Returnee Liaison
          </div>
        </div>

        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-2xl shadow-xl text-white p-6 sm:p-8 mb-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10 pointer-events-none">
            <ShieldCheck className="w-96 h-96" />
          </div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-600/60 rounded-full text-emerald-100 text-xs font-semibold mb-3 tracking-wide uppercase border border-emerald-400/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Saudi Returnee Contact & Reintegration Registry
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Registration Form for Nigerians Returned from Saudi Arabia
            </h1>
            <p className="mt-2 text-sm sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed">
              Barkanku da dawowa gida Najeriya! Please fill in your current Nigerian contact details and background so that government liaison officers, empowerment initiatives, and reintegration programs can reach you when support is available.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-emerald-200 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" /> 100% Free & Confidential
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" /> Direct Welfare & Liaison Outreach
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" /> Instant Registration Confirmation Slip
              </span>
            </div>
          </div>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-red-900">Registration Incomplete</h4>
              <p className="text-sm text-red-700 mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* The Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* SECTION 1: Personal & Current Contact */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-7">
            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">1. Personal & Current Nigerian Contact Details</h3>
                <p className="text-xs text-slate-500">Bayanan Kanku da Lambar Wayarku ta Najeriya</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Surname (Sunan Iyali) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.surname}
                  onChange={e => setFormData({ ...formData, surname: e.target.value })}
                  placeholder="e.g. Ibrahim"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  First Name (Sunan Farko) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="e.g. Idris"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Other Names (Sauran Suna)
                </label>
                <input
                  type="text"
                  value={formData.otherNames}
                  onChange={e => setFormData({ ...formData, otherNames: e.target.value })}
                  placeholder="e.g. Bello"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Gender (Jinsi) <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.gender}
                  onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="Male">Male (Namiji)</option>
                  <option value="Female">Female (Mace)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Date of Birth (Ranar Haihuwa)
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  State of Origin (Asalin Jiha)
                </label>
                <select
                  value={formData.stateOfOrigin}
                  onChange={e => setFormData({ ...formData, stateOfOrigin: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="">-- Select State of Origin --</option>
                  {NIGERIAN_STATES.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Critical Contact Details */}
            <div className="mt-5 p-4 bg-emerald-50/60 rounded-xl border border-emerald-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-emerald-950 uppercase tracking-wider mb-1">
                    Current Active Nigerian Phone (Kira) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3.5" />
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      placeholder="e.g. 0803 123 4567 or 090..."
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-emerald-200 rounded-lg text-sm text-slate-900 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                    />
                  </div>
                  <p className="text-[11px] text-emerald-800 mt-1">This is the main number officers will dial to contact you.</p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-emerald-950 uppercase tracking-wider">
                      WhatsApp Number
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-emerald-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.whatsappSameAsPhone}
                        onChange={handleWhatsappToggle}
                        className="rounded-xs text-emerald-600 focus:ring-emerald-500"
                      />
                      Same as phone
                    </label>
                  </div>
                  <input
                    type="tel"
                    disabled={formData.whatsappSameAsPhone}
                    value={formData.whatsapp}
                    onChange={e => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="WhatsApp contact"
                    className="w-full px-3.5 py-2.5 bg-white border border-emerald-200 rounded-lg text-sm text-slate-900 disabled:bg-emerald-100/50 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Current Nigerian State of Residence <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.currentResidenceState}
                  onChange={e => setFormData({ ...formData, currentResidenceState: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="">-- Jihar da kuke zaune a yanzu --</option>
                  {NIGERIAN_STATES.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. name@example.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Current Residential Address / Town / Landmark in Nigeria
                </label>
                <input
                  type="text"
                  value={formData.currentAddress}
                  onChange={e => setFormData({ ...formData, currentAddress: e.target.value })}
                  placeholder="e.g. No. 14 Zaria Road, Near Central Mosque, Kano"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: Saudi Arabia Experience */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-7">
            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">2. Saudi Arabia Work History & Return Information</h3>
                <p className="text-xs text-slate-500">Tarihin Zama da Aiki a Saudiyya da Ranar Dawowa</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  City Worked in Saudi Arabia <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.saudiCity}
                  onChange={e => setFormData({ ...formData, saudiCity: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="">-- Birnin da aka zauna --</option>
                  {POPULAR_SAUDI_CITIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                {formData.saudiCity === 'Other City' && (
                  <input
                    type="text"
                    required
                    value={formData.customSaudiCity}
                    onChange={e => setFormData({ ...formData, customSaudiCity: e.target.value })}
                    placeholder="Specify city name"
                    className="mt-2 w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Occupation / Work in Saudi
                </label>
                <input
                  type="text"
                  value={formData.occupationInSaudi}
                  onChange={e => setFormData({ ...formData, occupationInSaudi: e.target.value })}
                  placeholder="e.g. Driver, Chef, Construction, Housekeeper"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Year Returned to Nigeria <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.yearReturned}
                  onChange={e => setFormData({ ...formData, yearReturned: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {RETURN_YEARS.map(yr => (
                    <option key={yr} value={yr}>{yr}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Duration Stayed in Saudi
                </label>
                <input
                  type="text"
                  value={formData.durationInSaudi}
                  onChange={e => setFormData({ ...formData, durationInSaudi: e.target.value })}
                  placeholder="e.g. 3 years, 6 months"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Former Passport Number (Optional)
                </label>
                <input
                  type="text"
                  value={formData.passportNumber}
                  onChange={e => setFormData({ ...formData, passportNumber: e.target.value })}
                  placeholder="e.g. A01234567 (if remembered)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Pending Claims or Issues Toggle */}
            <div className="mt-5 p-4 rounded-xl border border-amber-200 bg-amber-50/50">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.hasPendingClaims}
                  onChange={e => setFormData({ ...formData, hasPendingClaims: e.target.checked })}
                  className="mt-1 rounded-xs text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <div>
                  <span className="text-sm font-bold text-amber-950">
                    Do you have any unpaid salary, end-of-service gratuity, or pending claims in Saudi Arabia?
                  </span>
                  <p className="text-xs text-amber-800">
                    Check this if your former Saudi employer owed you money or if you have unresolved legal/consular matters so embassy liaison officers can review your case.
                  </p>
                </div>
              </label>

              {formData.hasPendingClaims && (
                <div className="mt-3 pl-7">
                  <textarea
                    rows={2}
                    value={formData.pendingClaimsDescription}
                    onChange={e => setFormData({ ...formData, pendingClaimsDescription: e.target.value })}
                    placeholder="Briefly describe what is owed (e.g., 4 months unpaid salary, withheld end of service benefits, employer name)..."
                    className="w-full p-2.5 bg-white border border-amber-300 rounded-lg text-xs text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              )}
            </div>
          </div>

          {/* SECTION 3: Reintegration Support & Skills */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-7">
            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">3. Current Status, Skills & Support Needed</h3>
                <p className="text-xs text-slate-500">Irin Taimako ko Shirin da kuke bukata a Najeriya</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Current Employment Status in Nigeria
                </label>
                <select
                  value={formData.currentEmploymentStatus}
                  onChange={e => setFormData({ ...formData, currentEmploymentStatus: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="Unemployed">Unemployed (Ba Ni Da Aiki)</option>
                  <option value="Self-employed / Business">Self-employed / Private Business (Ina da Kasuwanci)</option>
                  <option value="Employed">Employed (Ina Aiki a Kamfani/Gwamnati)</option>
                  <option value="Seeking Training">Seeking Skills / Vocational Training (Ina Son Koyo)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Skills, Trade or Vocational Expertise
                </label>
                <input
                  type="text"
                  value={formData.skillsOrTrade}
                  onChange={e => setFormData({ ...formData, skillsOrTrade: e.target.value })}
                  placeholder="e.g. Electrical, Driving, Carpentry, Trading, Tailoring"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Primary Reintegration Support or Program Needed
                </label>
                <select
                  value={formData.supportNeeded}
                  onChange={e => setFormData({ ...formData, supportNeeded: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {SUPPORT_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Additional Information / Message for the Welfare Commission (Optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any other details you would like the liaison team to know..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: Alternative Family / Next of Kin Contact */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 sm:p-7">
            <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">4. Next of Kin / Alternative Family Contact in Nigeria</h3>
                <p className="text-xs text-slate-500">Wanda za a iya tuntuba idan layinku bai shiga ba</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Contact Person Full Name (Sunan Wanda Za a Tuntuba)
                </label>
                <input
                  type="text"
                  value={formData.nextOfKinName}
                  onChange={e => setFormData({ ...formData, nextOfKinName: e.target.value })}
                  placeholder="e.g. Fatima Ibrahim"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Relationship (Dangantaka)
                </label>
                <input
                  type="text"
                  value={formData.nextOfKinRelationship}
                  onChange={e => setFormData({ ...formData, nextOfKinRelationship: e.target.value })}
                  placeholder="e.g. Brother, Wife, Sister, Father, Uncle"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Contact Person Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.nextOfKinPhone}
                  onChange={e => setFormData({ ...formData, nextOfKinPhone: e.target.value })}
                  placeholder="e.g. 0812 345 6789"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Contact Person Town / State
                </label>
                <input
                  type="text"
                  value={formData.nextOfKinAddress}
                  onChange={e => setFormData({ ...formData, nextOfKinAddress: e.target.value })}
                  placeholder="e.g. Kaduna, Kaduna State"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>By clicking submit, your information will be securely entered into the Federal database for contact.</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3.5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving Your Details...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Submit Registration (Tura Bayani)
                </>
              )}
            </button>
          </div>
        </form>

        {/* Success Modal / Printable Slip */}
        {registeredReturnee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto">
            <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-emerald-100 my-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 ring-8 ring-emerald-50">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-full uppercase tracking-wider mb-2 border border-emerald-200">
                  Successfully Registered
                </div>
                <h2 className="text-2xl font-black text-slate-900">
                  Registration Complete!
                </h2>
                <p className="text-slate-600 text-xs sm:text-sm mt-1">
                  An karɓi bayanan ku cikin nasara. Please keep your Returnee Registration ID safe.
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

              {/* Summary Slip */}
              <div className="mt-5 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Citizen Name:</span>
                  <span className="font-bold text-slate-900">
                    {registeredReturnee.personal.surname} {registeredReturnee.personal.firstName} {registeredReturnee.personal.otherNames || ''}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Registered Phone:</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {registeredReturnee.personal.phone}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Current Residence:</span>
                  <span className="font-medium text-slate-900">
                    {registeredReturnee.personal.currentResidenceState} State
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Former Saudi City & Occupation:</span>
                  <span className="font-medium text-slate-900">
                    {registeredReturnee.saudiHistory.saudiCity} ({registeredReturnee.saudiHistory.occupationInSaudi || 'N/A'})
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Year of Return:</span>
                  <span className="font-medium text-slate-900">
                    {registeredReturnee.saudiHistory.yearReturned}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/60 pb-1.5">
                  <span className="text-slate-500">Support Category:</span>
                  <span className="font-semibold text-blue-700">
                    {registeredReturnee.reintegration.supportNeeded}
                  </span>
                </div>
                {registeredReturnee.nextOfKin?.fullName && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Next of Kin Contact:</span>
                    <span className="font-medium text-slate-900">
                      {registeredReturnee.nextOfKin.fullName} ({registeredReturnee.nextOfKin.phone})
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handlePrintSlip}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save Slip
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
