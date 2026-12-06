import React from 'react';
import { Mail, Phone, MapPin, Globe, Clock, ShieldCheck } from 'lucide-react';

export const ContactUs: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 bg-emerald-100 text-[#006A4E] px-3.5 py-1.5 rounded-full text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Welfare Representation</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Contact Support & Welfare Offices
          </h1>
          <p className="text-slate-600 text-sm max-w-xl mx-auto">
            Reach out to official Nigerian worker welfare offices in the Kingdom of Saudi Arabia for registration inquiries and assistance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Riyadh Office */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
              <div className="w-12 h-12 rounded-xl bg-[#006A4E] text-white flex items-center justify-center font-bold">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">National Welfare Office, Riyadh</h3>
                <p className="text-xs text-slate-500">Capital & Northern/Central Region</p>
              </div>
            </div>

            <ul className="space-y-4 text-xs text-slate-700">
              <li className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
                <span>Diplomatic Quarter, P.O. Box 94300, Riyadh 11693, Kingdom of Saudi Arabia</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-[#006A4E] shrink-0" />
                <span>+966 11 454 2888 / +966 11 454 3333</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-[#006A4E] shrink-0" />
                <span>riyadh@nigerianworkers.org.sa</span>
              </li>
              <li className="flex items-center space-x-3">
                <Clock className="w-4 h-4 text-[#006A4E] shrink-0" />
                <span>Sunday - Thursday: 8:30 AM - 3:30 PM</span>
              </li>
            </ul>
          </div>

          {/* Jeddah Office */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-4">
              <div className="w-12 h-12 rounded-xl bg-[#006A4E] text-white flex items-center justify-center font-bold">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-slate-900">Regional Welfare Office, Jeddah</h3>
                <p className="text-xs text-slate-500">Western Region (Makkah, Madinah, Jeddah)</p>
              </div>
            </div>

            <ul className="space-y-4 text-xs text-slate-700">
              <li className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-[#006A4E] shrink-0 mt-0.5" />
                <span>Al-Faisaliyyah District, Jeddah, Kingdom of Saudi Arabia</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-[#006A4E] shrink-0" />
                <span>+966 12 667 0751 / +966 12 667 0752</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-[#006A4E] shrink-0" />
                <span>jeddah@nigerianworkers.org.sa</span>
              </li>
              <li className="flex items-center space-x-3">
                <Clock className="w-4 h-4 text-[#006A4E] shrink-0" />
                <span>Sunday - Thursday: 8:30 AM - 3:30 PM</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
