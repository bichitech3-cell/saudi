import React, { useState } from 'react';
import { WorkerRecord } from '../types';
import { registerWorker, checkWorkerDuplicate } from '../utils/api';
import { RegistrationConfirmationModal } from './RegistrationConfirmationModal';
import { ShieldCheck, ChevronRight, ChevronLeft, CheckCircle2, AlertCircle, Loader2, HelpCircle } from 'lucide-react';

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

const createInitialFormState = () => ({
    personal: {
      surname: '',
      firstName: '',
      otherNames: '',
      gender: 'Male' as 'Male' | 'Female',
      dateOfBirth: '',
      maritalStatus: 'Single' as const,
      nationality: 'Nigerian',
      stateOfOrigin: 'Kano',
      lga: '',
      townOfOrigin: '',
      preferredLanguage: 'English',
      disabilityAssistance: '',
      otherIdInfo: '',
    },
    travel: {
      passportNumber: '',
      passportIssueDate: '',
      passportExpiryDate: '',
      passportIssuingAuthority: 'Nigeria Immigration Service',
      dateOfArrival: '',
      nigerianDepartureAirport: 'Nigeria',
    },
    contact: {
      primarySaudiMobile: '+966 ',
      altSaudiMobile: '',
      whatsappNumber: '+966 ',
      email: '',
      preferredCommMethod: 'WhatsApp' as const,
      saudiAddress: '',
      city: 'Riyadh',
      region: 'Riyadh Province',
      district: '',
      landmark: '',
      googleMapsLink: '',
    },
    employment: {
      occupation: '',
      employerName: '',
      employerPhone: '+966 ',
      employerAddress: '',
      workplaceLocation: '',
      recruitmentAgency: '',
      agencyContact: '',
      employmentDate: '',
      employmentStatus: 'Currently Employed' as const,
      contractStatus: 'Valid Contract',
      trustedColleagueName: '',
      trustedColleaguePhone: '',
    },
    nextOfKin: {
      fullName: '',
      relationship: 'Wife',
      gender: 'Female' as 'Male' | 'Female',
      primaryPhone: '+234 ',
      altPhone: '',
      whatsappNumber: '+234 ',
      email: '',
      stateOfResidence: 'Kano',
      lga: '',
      town: '',
      residentialAddress: '',
      landmark: '',
      occupation: '',
      altContactName: '',
      altContactRelationship: '',
      altContactPhone: '',
      altContactWhatsapp: '',
    },
    family: {
      fatherName: '',
      fatherPhone: '',
      motherName: '',
      motherPhone: '',
      spouseName: '',
      spousePhone: '',
      numberOfChildren: 0,
      familyHomeAddress: '',
      trustedRepresentativeName: '',
      trustedRepresentativePhone: '',
    },
    emergency: {
      medicalConditions: '',
      medications: '',
      allergies: '',
      preferredHospital: '',
      saudiEmergencyContactName: '',
      saudiEmergencyRelationship: 'Friend / Colleague',
      saudiEmergencyPhone: '+966 ',
      specialWelfareConcerns: '',
      employmentOrAccommodationDifficulties: '',
    },
    declarationSigned: false,
  });

export const RegisterWizard: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [successWorker, setSuccessWorker] = useState<WorkerRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState(createInitialFormState);

  const updateSection = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev as any)[section],
        [field]: value
      }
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
      }
    }));
  };

  const handleNext = async () => {
    if (loading) return;
    setErrorMsg('');

    if (currentStep === 1) {
      if (!formData.personal.surname.trim() || !formData.personal.firstName.trim()) {
        setErrorMsg('Please write your Family Name (Surname) and First Name.');
        return;
      }
      if (!formData.personal.dateOfBirth) {
        setErrorMsg('Please choose your Date of Birth.');
        return;
      }
      if (!formData.travel.passportNumber.trim()) {
        setErrorMsg('Please write your Nigerian Passport Number.');
        return;
      }

      setLoading(true);
      try {
        const dupCheck = await checkWorkerDuplicate({
          passportNumber: formData.travel.passportNumber,
          surname: formData.personal.surname,
          firstName: formData.personal.firstName,
          otherNames: formData.personal.otherNames,
          dateOfBirth: formData.personal.dateOfBirth,
        });
        if (dupCheck.isDuplicate) {
          setErrorMsg(dupCheck.message || 'Double entry not allowed: This worker is already registered.');
          return;
        }
      } catch {
        // Proceed if pre-check fails; final submission enforces strict check as well
      } finally {
        setLoading(false);
      }
    } else if (currentStep === 2) {
      const mobileDigits = formData.contact.primarySaudiMobile.replace(/\D/g, '');
      if (!formData.contact.primarySaudiMobile.trim() || mobileDigits === '966' || mobileDigits.length < 7) {
        setErrorMsg('Please write your full Saudi Phone Number so we can reach you.');
        return;
      }
      if (!formData.contact.saudiAddress.trim()) {
        setErrorMsg('Please write the street or area where you live in Saudi Arabia.');
        return;
      }
      if (!formData.employment.occupation.trim()) {
        setErrorMsg('Please write the kind of job or work you do.');
        return;
      }
    } else if (currentStep === 3) {
      const nokDigits = formData.nextOfKin.primaryPhone.replace(/\D/g, '');
      if (!formData.nextOfKin.fullName.trim()) {
        setErrorMsg('Please write the full name of your family member in Nigeria.');
        return;
      }
      if (!formData.nextOfKin.primaryPhone.trim() || nokDigits === '234' || nokDigits.length < 7) {
        setErrorMsg('Please write your family member’s full Nigerian phone number.');
        return;
      }
      if (!formData.nextOfKin.residentialAddress.trim()) {
        setErrorMsg('Please write their house address or village/town in Nigeria.');
        return;
      }
    } else if (currentStep === 4) {
      if (!formData.declarationSigned) {
        setErrorMsg('Please tick the agreement box above before clicking Finish & Submit.');
        return;
      }
    }

    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (loading) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const savedWorker = await registerWorker(formData);
      setSuccessWorker(savedWorker);
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not save your form. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const stepsTitle = [
    'Step 1: About You & Your Passport',
    'Step 2: Your Saudi Address & Job',
    'Step 3: Family Contact in Nigeria',
    'Step 4: Emergency Info & Finish',
  ];

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      {successWorker && (
        <RegistrationConfirmationModal
          worker={successWorker}
          onClose={() => {
            setSuccessWorker(null);
            setFormData(createInitialFormState());
            setCurrentStep(1);
          }}
        />
      )}

      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 bg-emerald-100 text-[#006A4E] px-3.5 py-1.5 rounded-full text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Easy Worker Registration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Register Your Details
          </h1>
          <p className="text-slate-600 text-sm max-w-lg mx-auto">
            Fill out this simple 4-step form. Fields with <span className="text-red-600 font-bold">*</span> must be filled. Everything else is optional.
          </p>
        </div>

        {/* Simple Progress Bar */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-[#006A4E]">
              {stepsTitle[currentStep - 1]}
            </span>
            <span className="text-xs font-bold text-slate-500">
              {currentStep} of 4
            </span>
          </div>
          <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
            <div
              className="bg-[#006A4E] h-full transition-all duration-300 rounded-full"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Error Box */}
        {errorMsg && (
          <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl flex items-center space-x-3 text-red-800 text-sm font-medium">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Container */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleNext();
          }}
          noValidate
          className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6"
        >
          {/* STEP 1: PERSONAL & PASSPORT */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-lg font-bold text-slate-900">1. Who Are You?</h2>
                <p className="text-xs text-slate-500">Write your name exactly as it appears on your Nigerian Passport.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Surname (Family Name) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.personal.surname}
                    onChange={e => updateSection('personal', 'surname', e.target.value)}
                    placeholder="e.g. Bello"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    First Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.personal.firstName}
                    onChange={e => updateSection('personal', 'firstName', e.target.value)}
                    placeholder="e.g. Musa"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Middle Name <span className="text-xs font-normal text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.personal.otherNames}
                    onChange={e => updateSection('personal', 'otherNames', e.target.value)}
                    placeholder="e.g. Ibrahim"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Gender <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.personal.gender}
                    onChange={e => updateSection('personal', 'gender', e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
                  >
                    <option value="Male">Male (Man)</option>
                    <option value="Female">Female (Woman)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Date of Birth <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.personal.dateOfBirth}
                    onChange={e => updateSection('personal', 'dateOfBirth', e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Are you Married?
                  </label>
                  <select
                    value={formData.personal.maritalStatus}
                    onChange={e => updateSection('personal', 'maritalStatus', e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
                  >
                    <option value="Single">Single (Not Married)</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Your State in Nigeria <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.personal.stateOfOrigin}
                    onChange={e => updateSection('personal', 'stateOfOrigin', e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
                  >
                    {NIGERIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Your Local Government or Town <span className="text-xs font-normal text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.personal.lga}
                    onChange={e => updateSection('personal', 'lga', e.target.value)}
                    placeholder="e.g. Dala, Ikeja, or Nnewi"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      Nigerian Passport Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.travel.passportNumber}
                      onChange={e => updateSection('travel', 'passportNumber', e.target.value)}
                      placeholder="e.g. A09876543"
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white font-mono"
                    />
                    <p className="text-[11px] text-slate-600 mt-1">Look at the top right corner of your green Nigerian passport.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1">
                      Language You Speak Best
                    </label>
                    <select
                      value={formData.personal.preferredLanguage}
                      onChange={e => updateSection('personal', 'preferredLanguage', e.target.value)}
                      className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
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
            </div>
          )}

          {/* STEP 2: SAUDI ADDRESS & WORK */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-lg font-bold text-slate-900">2. Your Phone, House & Job in Saudi Arabia</h2>
                <p className="text-xs text-slate-500">Tell us how to call you and where you live and work right now.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Your Saudi Phone Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.contact.primarySaudiMobile}
                    onChange={e => updateSection('contact', 'primarySaudiMobile', e.target.value)}
                    placeholder="+966 50 123 4567"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Your WhatsApp Number <span className="text-xs font-normal text-slate-500">(If different)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.contact.whatsappNumber}
                    onChange={e => updateSection('contact', 'whatsappNumber', e.target.value)}
                    placeholder="+966 50 123 4567"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Which City Do You Live In? <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.contact.city}
                    onChange={e => handleCityChange(e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
                  >
                    {SAUDI_CITIES.map(c => (
                      <option key={c.city} value={c.city}>{c.city}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    House Street / Area Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.contact.saudiAddress}
                    onChange={e => updateSection('contact', 'saudiAddress', e.target.value)}
                    placeholder="e.g. Al-Malaz, Building 12"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Popular Place Near Your House <span className="text-xs font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.contact.landmark}
                  onChange={e => updateSection('contact', 'landmark', e.target.value)}
                  placeholder="e.g. Near Al-Rajhi Mosque or Panda Supermarket"
                  className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    What Work Do You Do? <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.employment.occupation}
                    onChange={e => updateSection('employment', 'occupation', e.target.value)}
                    placeholder="e.g. Driver, Nurse, House Helper, Engineer"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Are You Working Right Now?
                  </label>
                  <select
                    value={formData.employment.employmentStatus}
                    onChange={e => updateSection('employment', 'employmentStatus', e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
                  >
                    <option value="Currently Employed">Yes, I am working</option>
                    <option value="Self-employed">Yes, I work for myself</option>
                    <option value="Unemployed">No, looking for work</option>
                    <option value="On leave">I am on holiday / leave</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Name of Company or Boss You Work For <span className="text-xs font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.employment.employerName}
                  onChange={e => updateSection('employment', 'employerName', e.target.value)}
                  placeholder="Write company name or sponsor's name"
                  className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>
            </div>
          )}

          {/* STEP 3: NEXT OF KIN IN NIGERIA */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-lg font-bold text-slate-900">3. Family Person to Call in Nigeria</h2>
                <p className="text-xs text-slate-500">
                  Give us the phone number and address of one trusted relative in Nigeria we can call if there is an emergency.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Full Name of Your Relative <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin.fullName}
                    onChange={e => updateSection('nextOfKin', 'fullName', e.target.value)}
                    placeholder="e.g. Aisha Bello"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Who Is This Person To You? <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.nextOfKin.relationship}
                    onChange={e => updateSection('nextOfKin', 'relationship', e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Their Phone Number in Nigeria <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin.primaryPhone}
                    onChange={e => updateSection('nextOfKin', 'primaryPhone', e.target.value)}
                    placeholder="+234 803 123 4567"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Their WhatsApp Number <span className="text-xs font-normal text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin.whatsappNumber}
                    onChange={e => updateSection('nextOfKin', 'whatsappNumber', e.target.value)}
                    placeholder="+234 803 123 4567"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Which State Do They Live In? <span className="text-red-600">*</span>
                  </label>
                  <select
                    value={formData.nextOfKin.stateOfResidence}
                    onChange={e => updateSection('nextOfKin', 'stateOfResidence', e.target.value)}
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E] bg-white"
                  >
                    {NIGERIAN_STATES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Their House Address / Town <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.nextOfKin.residentialAddress}
                    onChange={e => updateSection('nextOfKin', 'residentialAddress', e.target.value)}
                    placeholder="e.g. No 5 Kano Road, Sabon Gari"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Your Father's Name <span className="text-xs font-normal text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.family.fatherName}
                    onChange={e => updateSection('family', 'fatherName', e.target.value)}
                    placeholder="Father's full name"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Your Mother's Name <span className="text-xs font-normal text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.family.motherName}
                    onChange={e => updateSection('family', 'motherName', e.target.value)}
                    placeholder="Mother's full name"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: EMERGENCY & CONSENT */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-lg font-bold text-slate-900">4. Emergency Contact in Saudi Arabia & Finish</h2>
                <p className="text-xs text-slate-500">Optional safety information and your final confirmation.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Friend in Saudi Arabia (Name) <span className="text-xs font-normal text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.emergency.saudiEmergencyContactName}
                    onChange={e => updateSection('emergency', 'saudiEmergencyContactName', e.target.value)}
                    placeholder="Name of a friend near you in Saudi"
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1">
                    Friend's Phone Number <span className="text-xs font-normal text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.emergency.saudiEmergencyPhone}
                    onChange={e => updateSection('emergency', 'saudiEmergencyPhone', e.target.value)}
                    placeholder="+966 50 ..."
                    className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Do you have any sickness or allergies? <span className="text-xs font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.emergency.medicalConditions}
                  onChange={e => updateSection('emergency', 'medicalConditions', e.target.value)}
                  placeholder="Leave blank if you are healthy"
                  className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1">
                  Are you having any problem with your work or house right now? <span className="text-xs font-normal text-slate-500">(Optional)</span>
                </label>
                <textarea
                  value={formData.emergency.employmentOrAccommodationDifficulties}
                  onChange={e => updateSection('emergency', 'employmentOrAccommodationDifficulties', e.target.value)}
                  placeholder="Write here if you need help, or leave empty if everything is okay"
                  rows={2}
                  className="w-full px-3.5 py-3 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div className="bg-emerald-50 p-5 rounded-xl border border-emerald-200 space-y-3">
                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    id="declaration"
                    checked={formData.declarationSigned}
                    onChange={e => setFormData(prev => ({ ...prev, declarationSigned: e.target.checked }))}
                    className="mt-1 h-5 w-5 rounded border-slate-300 text-[#006A4E] focus:ring-[#006A4E] cursor-pointer"
                  />
                  <label htmlFor="declaration" className="text-sm text-slate-800 font-semibold cursor-pointer leading-relaxed">
                    I confirm that everything I wrote is true. You can keep my details safely and call my family if there is an emergency. <span className="text-red-600">*</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Inline Error Box right above buttons */}
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded-xl flex items-center space-x-3 text-red-800 text-sm font-medium">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Simple Navigation Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-slate-200">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setCurrentStep(prev => prev - 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 flex items-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Go Back
              </button>
            ) : (
              <div></div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 rounded-xl bg-[#006A4E] hover:bg-[#00553E] text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all flex items-center disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
              ) : currentStep === 4 ? (
                <>
                  Finish & Submit <CheckCircle2 className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  Continue <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
