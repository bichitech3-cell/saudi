import React, { useState } from 'react';
import { WorkerRecord } from '../types';
import { updateWorkerRecord } from '../utils/api';
import {
  X,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  MapPin,
  Briefcase,
  Users,
  ShieldAlert,
} from 'lucide-react';

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara'
];

const SAUDI_CITIES = [
  { city: 'Riyadh', region: 'Riyadh Province' },
  { city: 'Jeddah', region: 'Makkah Province' },
  { city: 'Makkah', region: 'Makkah Province' },
  { city: 'Madinah', region: 'Madinah Province' },
  { city: 'Dammam', region: 'Eastern Province' },
  { city: 'Al-Khobar', region: 'Eastern Province' },
  { city: 'Taif', region: 'Makkah Province' },
  { city: 'Tabuk', region: 'Tabuk Province' },
  { city: 'Abha', region: 'Asir Province' },
  { city: 'Buraidah', region: 'Qassim Province' },
  { city: 'Other City', region: 'Other Region' },
];

interface EditWorkerModalProps {
  worker: WorkerRecord;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: WorkerRecord) => void;
}

export const EditWorkerModal: React.FC<EditWorkerModalProps> = ({
  worker,
  isOpen,
  onClose,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<'personal' | 'contact' | 'kin' | 'emergency'>('personal');
  const [formData, setFormData] = useState<WorkerRecord>(() => JSON.parse(JSON.stringify(worker)));
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const updateSection = (section: keyof WorkerRecord, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...((prev[section] as any) || {}),
        [field]: value,
      },
    }));
  };

  const handleCityChange = (selectedCity: string) => {
    const match = SAUDI_CITIES.find(c => c.city === selectedCity);
    setFormData(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        city: selectedCity,
        region: match ? match.region : 'Riyadh Province',
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg('');
    setSuccessMsg('');

    // Validations
    if (!formData.personal?.surname?.trim() || !formData.personal?.firstName?.trim()) {
      setErrorMsg('Surname and First Name are required.');
      setActiveTab('personal');
      return;
    }

    if (!formData.travel?.passportNumber?.trim()) {
      setErrorMsg('Passport Number is required.');
      setActiveTab('personal');
      return;
    }

    if (!formData.contact?.primarySaudiMobile?.trim()) {
      setErrorMsg('Saudi Phone Number is required.');
      setActiveTab('contact');
      return;
    }

    if (!formData.nextOfKin?.fullName?.trim() || !formData.nextOfKin?.primaryPhone?.trim()) {
      setErrorMsg('Next of Kin Full Name and Phone Number are required.');
      setActiveTab('kin');
      return;
    }

    // Recompute age if date of birth changed
    let age = formData.personal.age || 30;
    if (formData.personal?.dateOfBirth) {
      const dob = new Date(formData.personal.dateOfBirth);
      if (!Number.isNaN(dob.getTime())) {
        const diff = Date.now() - dob.getTime();
        age = Math.abs(new Date(diff).getUTCFullYear() - 1970);
      }
    }

    const payload: WorkerRecord = {
      ...formData,
      personal: {
        ...formData.personal,
        age,
      },
    };

    setLoading(true);
    try {
      const saved = await updateWorkerRecord(worker.id, payload);
      setSuccessMsg('Record updated successfully!');
      setTimeout(() => {
        onSave(saved);
        onClose();
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update record. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 my-6 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#006A4E] text-white px-6 py-4 flex justify-between items-center shrink-0">
          <div>
            <h3 className="font-bold text-lg flex items-center">
              Edit Worker Registration Record
            </h3>
            <p className="text-xs text-emerald-100 font-mono">
              Registration ID: <span className="text-amber-300 font-bold">{worker.id}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-emerald-100 hover:text-white p-1 rounded-lg hover:bg-[#00553E] transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Headers */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-4 sm:px-6 overflow-x-auto shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center ${
              activeTab === 'personal'
                ? 'border-[#006A4E] text-[#006A4E]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5 mr-1.5" /> 1. Personal & Passport
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center ${
              activeTab === 'contact'
                ? 'border-[#006A4E] text-[#006A4E]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 mr-1.5" /> 2. Saudi Address & Job
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('kin')}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center ${
              activeTab === 'kin'
                ? 'border-[#006A4E] text-[#006A4E]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5 mr-1.5" /> 3. Next of Kin (Nigeria)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('emergency')}
            className={`py-3 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center ${
              activeTab === 'emergency'
                ? 'border-[#006A4E] text-[#006A4E]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 mr-1.5" /> 4. Emergency & Notes
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-grow">
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-600 p-3.5 rounded-xl flex items-center space-x-3 text-red-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3.5 rounded-xl flex items-center space-x-3 text-emerald-800 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: PERSONAL & PASSPORT */}
          {activeTab === 'personal' && (
            <div className="space-y-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Personal Identification
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Surname (Family Name) *
                  </label>
                  <input
                    type="text"
                    value={formData.personal?.surname || ''}
                    onChange={e => updateSection('personal', 'surname', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={formData.personal?.firstName || ''}
                    onChange={e => updateSection('personal', 'firstName', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Middle Name
                  </label>
                  <input
                    type="text"
                    value={formData.personal?.otherNames || ''}
                    onChange={e => updateSection('personal', 'otherNames', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gender *
                  </label>
                  <select
                    value={formData.personal?.gender || 'Male'}
                    onChange={e => updateSection('personal', 'gender', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    value={formData.personal?.dateOfBirth || ''}
                    onChange={e => updateSection('personal', 'dateOfBirth', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Marital Status
                  </label>
                  <select
                    value={formData.personal?.maritalStatus || 'Single'}
                    onChange={e => updateSection('personal', 'maritalStatus', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    State of Origin (Nigeria) *
                  </label>
                  <select
                    value={formData.personal?.stateOfOrigin || 'Kano'}
                    onChange={e => updateSection('personal', 'stateOfOrigin', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    {NIGERIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Local Government / Town
                  </label>
                  <input
                    type="text"
                    value={formData.personal?.lga || ''}
                    onChange={e => updateSection('personal', 'lga', e.target.value)}
                    placeholder="e.g. Dala, Ikeja"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Nigerian Passport Number *
                  </label>
                  <input
                    type="text"
                    value={formData.travel?.passportNumber || ''}
                    onChange={e => updateSection('travel', 'passportNumber', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white font-mono focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Preferred Language
                  </label>
                  <select
                    value={formData.personal?.preferredLanguage || 'English'}
                    onChange={e => updateSection('personal', 'preferredLanguage', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    <option value="English">English</option>
                    <option value="Hausa">Hausa</option>
                    <option value="Yoruba">Yoruba</option>
                    <option value="Igbo">Igbo</option>
                    <option value="Arabic">Arabic</option>
                    <option value="Pidgin">Pidgin English</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SAUDI CONTACT & JOB */}
          {activeTab === 'contact' && (
            <div className="space-y-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Saudi Arabia Contact & Workplace
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Saudi Mobile Phone Number *
                  </label>
                  <input
                    type="text"
                    value={formData.contact?.primarySaudiMobile || ''}
                    onChange={e => updateSection('contact', 'primarySaudiMobile', e.target.value)}
                    placeholder="+966 50 ..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={formData.contact?.whatsappNumber || ''}
                    onChange={e => updateSection('contact', 'whatsappNumber', e.target.value)}
                    placeholder="+966 50 ..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Saudi City *
                  </label>
                  <select
                    value={formData.contact?.city || 'Riyadh'}
                    onChange={e => handleCityChange(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    {SAUDI_CITIES.map(c => (
                      <option key={c.city} value={c.city}>{c.city} ({c.region})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Saudi House Address / Street *
                  </label>
                  <input
                    type="text"
                    value={formData.contact?.saudiAddress || ''}
                    onChange={e => updateSection('contact', 'saudiAddress', e.target.value)}
                    placeholder="e.g. Al-Malaz, Building 12"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Popular Place / Landmark Near House
                </label>
                <input
                  type="text"
                  value={formData.contact?.landmark || ''}
                  onChange={e => updateSection('contact', 'landmark', e.target.value)}
                  placeholder="e.g. Near Al-Rajhi Mosque"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div className="border-t border-slate-200 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Occupation / Work You Do *
                  </label>
                  <input
                    type="text"
                    value={formData.employment?.occupation || ''}
                    onChange={e => updateSection('employment', 'occupation', e.target.value)}
                    placeholder="e.g. Driver, Nurse, Engineer"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Employment Status
                  </label>
                  <select
                    value={formData.employment?.employmentStatus || 'Currently Employed'}
                    onChange={e => updateSection('employment', 'employmentStatus', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    <option value="Currently Employed">Currently Employed</option>
                    <option value="Self-employed">Self-employed</option>
                    <option value="Unemployed">Unemployed</option>
                    <option value="On leave">On leave</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Name of Company or Boss You Work For
                </label>
                <input
                  type="text"
                  value={formData.employment?.employerName || ''}
                  onChange={e => updateSection('employment', 'employerName', e.target.value)}
                  placeholder="Company name or sponsor's name"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>
            </div>
          )}

          {/* TAB 3: NEXT OF KIN */}
          {activeTab === 'kin' && (
            <div className="space-y-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Trusted Family Member in Nigeria
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Next of Kin Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin?.fullName || ''}
                    onChange={e => updateSection('nextOfKin', 'fullName', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Relationship *
                  </label>
                  <select
                    value={formData.nextOfKin?.relationship || 'Wife'}
                    onChange={e => updateSection('nextOfKin', 'relationship', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    <option value="Wife">Wife</option>
                    <option value="Husband">Husband</option>
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Brother">Brother</option>
                    <option value="Sister">Sister</option>
                    <option value="Son">Son</option>
                    <option value="Daughter">Daughter</option>
                    <option value="Uncle / Aunt">Uncle / Aunt</option>
                    <option value="Close Friend">Close Friend</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nigerian Phone Number *
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin?.primaryPhone || ''}
                    onChange={e => updateSection('nextOfKin', 'primaryPhone', e.target.value)}
                    placeholder="+234 803 ..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Their WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin?.whatsappNumber || ''}
                    onChange={e => updateSection('nextOfKin', 'whatsappNumber', e.target.value)}
                    placeholder="+234 803 ..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    State of Residence *
                  </label>
                  <select
                    value={formData.nextOfKin?.stateOfResidence || 'Kano'}
                    onChange={e => updateSection('nextOfKin', 'stateOfResidence', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#006A4E]"
                  >
                    {NIGERIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    House Address / Town in Nigeria
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin?.residentialAddress || ''}
                    onChange={e => updateSection('nextOfKin', 'residentialAddress', e.target.value)}
                    placeholder="e.g. 15 Kano Road"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EMERGENCY & HEALTH */}
          {activeTab === 'emergency' && (
            <div className="space-y-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Emergency & Health Notes
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Friend's Name in Saudi Arabia
                  </label>
                  <input
                    type="text"
                    value={formData.emergency?.saudiEmergencyContactName || ''}
                    onChange={e => updateSection('emergency', 'saudiEmergencyContactName', e.target.value)}
                    placeholder="Name of a friend in Saudi"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Friend's Phone Number
                  </label>
                  <input
                    type="text"
                    value={formData.emergency?.saudiEmergencyPhone || ''}
                    onChange={e => updateSection('emergency', 'saudiEmergencyPhone', e.target.value)}
                    placeholder="+966 50 ..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Medical Conditions / Allergies
                </label>
                <input
                  type="text"
                  value={formData.emergency?.medicalConditions || ''}
                  onChange={e => updateSection('emergency', 'medicalConditions', e.target.value)}
                  placeholder="e.g. Asthma, Penicillin allergy, or None"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Current Difficulties or Welfare Needs (If any)
                </label>
                <textarea
                  value={formData.emergency?.employmentOrAccommodationDifficulties || ''}
                  onChange={e => updateSection('emergency', 'employmentOrAccommodationDifficulties', e.target.value)}
                  rows={2}
                  placeholder="Describe any issues with sponsor, housing, or salary"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-600 p-3.5 rounded-xl flex items-center space-x-3 text-red-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-[#006A4E] hover:bg-[#00553E] text-white font-bold text-xs shadow flex items-center transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> Saving Changes...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 mr-1.5" /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
