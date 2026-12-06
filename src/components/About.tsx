import React from 'react';
import { ShieldCheck, Award, Users, FileText, CheckCircle2 } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center space-x-2 bg-emerald-100 text-[#006A4E] px-3.5 py-1.5 rounded-full text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Mission Statement & Mandate</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            About the National Nigerian Workers Portal in Saudi Arabia
          </h1>
          <p className="text-slate-600 text-base max-w-2xl mx-auto">
            Established for the welfare and registration of Nigerian citizens working and residing in Saudi Arabia.
          </p>
        </div>

        {/* Content Box */}
        <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-sm border border-slate-200 space-y-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center">
              <Award className="w-5 h-5 text-[#006A4E] mr-2" /> Our Core Mandate
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              The Kingdom of Saudi Arabia hosts a vibrant and industrious community of Nigerian citizens working across diverse sectors including engineering, healthcare, education, construction, technology, commerce, and domestic care. The National Workers Registration, Welfare and Emergency Contact Management Portal was created to ensure that every Nigerian worker is accounted for, protected, and connected to national welfare support services.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center">
              <Users className="w-5 h-5 text-[#006A4E] mr-2" /> Key Objectives
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 text-sm mb-1">Accurate Demographic Data</h4>
                <p className="text-xs text-slate-600">Maintaining an up-to-date census of Nigerians by state of origin, employer, and Saudi region.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 text-sm mb-1">Emergency Response Readiness</h4>
                <p className="text-xs text-slate-600">Enabling immediate communication with relatives in Nigeria during critical welfare situations.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 text-sm mb-1">Labour & Welfare Protection</h4>
                <p className="text-xs text-slate-600">Assisting workers with employment disputes, contract renewals, and repatriation support.</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 text-sm mb-1">Secure Data Privacy</h4>
                <p className="text-xs text-slate-600">Rigorous adherence to data protection standards (NDPR & Saudi PDPL) with restricted consular access.</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center">
              <FileText className="w-5 h-5 text-[#006A4E] mr-2" /> Data Confidentiality Assurance
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              We recognise the immense sensitivity of passport numbers, Iqama details, medical records, and next-of-kin information. All data transmitted through this portal is encrypted in transit and at rest. Information is never sold, shared with unauthorised employers, or made publicly searchable.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
