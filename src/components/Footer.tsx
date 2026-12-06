import React from 'react';
import { ShieldCheck, Mail, Phone, MapPin, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#002B1D] text-emerald-100 border-t-4 border-[#006A4E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Identity */}
          <div className="md:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-[#006A4E]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-white font-bold text-base leading-tight">NWSA PORTAL</h3>
                <p className="text-xs text-emerald-300">National Welfare Database</p>
              </div>
            </div>
            <p className="text-xs text-emerald-200 leading-relaxed mb-4">
              Official registration, welfare monitoring and emergency response management portal for Nigerian citizens working or residing in the Kingdom of Saudi Arabia.
            </p>
            <div className="flex items-center space-x-2 text-xs text-amber-300 bg-[#004D38] p-2 rounded border border-[#006A4E]">
              <Globe className="w-4 h-4 shrink-0" />
              <span>Compliant with NDPR & Saudi PDPL</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 border-b border-[#006A4E] pb-2">Quick Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#home" className="hover:text-amber-300 transition-colors">Home & Overview</a></li>
              <li><a href="#register" className="hover:text-amber-300 transition-colors">Worker Registration Form</a></li>
              <li><a href="#verify" className="hover:text-amber-300 transition-colors">Verify Registration Status</a></li>
              <li><a href="#emergency" className="hover:text-amber-300 transition-colors">Emergency Assistance & Hotline</a></li>
              <li><a href="#contact" className="hover:text-amber-300 transition-colors">Support Offices</a></li>
            </ul>
          </div>

          {/* Col 3: Consular Offices */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 border-b border-[#006A4E] pb-2">Welfare Contacts</h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>National Welfare Mission, Diplomatic Quarter, Riyadh, KSA</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>+966 11 454 2888 / +966 11 454 3333</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>welfare@nigerianworkers.org.sa</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Data Privacy Notice */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 border-b border-[#006A4E] pb-2">Data Protection</h4>
            <p className="text-xs text-emerald-200 leading-relaxed mb-3">
              All personal, passport, Iqama and medical information submitted are strictly confidential and protected by diplomatic privacy protocols. Accessed only by authorised welfare officers during emergencies.
            </p>
            <div className="text-[11px] text-amber-300 bg-amber-950/40 p-2.5 rounded border border-amber-500/30">
              Note: Never share your registration password or PIN with unauthorised persons or third-party recruitment agents.
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-[#004D38] flex flex-col sm:flex-row justify-between items-center text-xs text-emerald-300">
          <div>
            &copy; {new Date().getFullYear()} Federal Republic of Nigeria - Mission in Saudi Arabia. All Rights Reserved.
          </div>
          <div className="mt-2 sm:mt-0 space-x-4">
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span className="hover:underline cursor-pointer">Terms of Service</span>
            <span className="hover:underline cursor-pointer">Consular Support Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
