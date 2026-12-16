import React from 'react';
import { ShieldCheck, UserCheck, PhoneCall, FileText, Lock, Globe, Users, Award, AlertTriangle, CheckCircle2, HeartHandshake } from 'lucide-react';

interface HomeProps {
  setCurrentView: (view: string) => void;
}

export const Home: React.FC<HomeProps> = ({ setCurrentView }) => {
  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-[#004D38] via-[#006A4E] to-[#002B1D] text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-emerald-800/80 border border-emerald-500/50 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-300">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Official Consular Welfare & Registration Portal</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              YOUR SAFETY, IDENTITY AND <span className="text-amber-400 underline decoration-amber-400/50 decoration-wavy">WELLBEING MATTER.</span>
            </h1>

            <p className="text-base sm:text-lg text-emerald-100 leading-relaxed font-normal max-w-2xl">
              Register your information to help maintain an accurate record of Nigerians living and working in Saudi Arabia. Your information can help authorised welfare representatives reach your family and next of kin during emergencies, medical crises, or repatriation assistance.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                onClick={() => setCurrentView('register')}
                className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex items-center text-base cursor-pointer"
              >
                <FileText className="w-5 h-5 mr-2" /> Register Now
              </button>

              <button
                onClick={() => setCurrentView('emergency')}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex items-center text-base cursor-pointer"
              >
                <PhoneCall className="w-5 h-5 mr-2" /> Emergency Assistance
              </button>

              <button
                onClick={() => setCurrentView('verify')}
                className="bg-[#003B2B] hover:bg-[#002B1D] text-emerald-100 hover:text-white border border-emerald-500/50 font-semibold px-6 py-4 rounded-xl shadow transition-all flex items-center text-base cursor-pointer"
              >
                <UserCheck className="w-5 h-5 mr-2 text-amber-300" /> Check Status
              </button>
            </div>
          </div>

          {/* Hero Card / Quick Stat Box */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 sm:p-8 border border-white/20 shadow-2xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-400 flex items-center justify-center text-slate-900 font-bold shadow">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg">National Database</h3>
                    <p className="text-xs text-emerald-200">Active Registrations & Welfare Monitor</p>
                  </div>
                </div>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2.5 py-1 rounded-full font-semibold border border-emerald-400/30">
                  Secure & Encrypted
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/20 p-4 rounded-xl border border-white/10">
                  <div className="text-2xl sm:text-3xl font-black text-amber-400">12,450+</div>
                  <div className="text-xs text-emerald-200 mt-1">Registered Citizens</div>
                </div>
                <div className="bg-black/20 p-4 rounded-xl border border-white/10">
                  <div className="text-2xl sm:text-3xl font-black text-emerald-300">5 Regions</div>
                  <div className="text-xs text-emerald-200 mt-1">Across Saudi Arabia</div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center text-xs text-emerald-100">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 mr-2 shrink-0" />
                  <span>Rapid consular response during emergencies</span>
                </div>
                <div className="flex items-center text-xs text-emerald-100">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 mr-2 shrink-0" />
                  <span>Verified Next-of-Kin notification protocol</span>
                </div>
                <div className="flex items-center text-xs text-emerald-100">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 mr-2 shrink-0" />
                  <span>Employment & welfare dispute resolution</span>
                </div>
              </div>

              <button
                onClick={() => setCurrentView('worker-login')}
                className="w-full bg-emerald-800 hover:bg-emerald-700 text-emerald-100 text-xs font-bold py-3 rounded-xl border border-emerald-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                Already Registered? Access Worker Self-Service Portal &rarr;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Returnees Special Callout Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20">
        <div className="bg-gradient-to-r from-teal-950 via-emerald-900 to-slate-900 rounded-2xl p-6 sm:p-8 shadow-xl border border-emerald-500/30 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400 text-slate-950 rounded-full text-xs font-black uppercase tracking-wider">
              <HeartHandshake className="w-3.5 h-3.5" /> For Returned Citizens (Dawowa Daga Saudiyya)
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Did You Return to Nigeria from Saudi Arabia?
            </h3>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              If you have come back home to Nigeria, please fill in your current Nigerian phone number, residential address, and support needs so the welfare liaison commission and empowerment initiatives can reach you when opportunities arise.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
            <button
              onClick={() => setCurrentView('returnee-register')}
              className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 font-black rounded-xl text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Fill Returnee Information (Rajista) &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Why Register Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#006A4E]">Welfare Protection & Care</h2>
          <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Why Registration Is Crucial For Every Nigerian in Saudi Arabia
          </h3>
          <p className="text-slate-600 text-base">
            Authorised welfare representatives provide national protection, welfare monitoring, and emergency intervention. Registration ensures you are never invisible when you need assistance most.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute top-0 left-0 h-1.5 w-full bg-[#006A4E]"></div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#006A4E] flex items-center justify-center font-bold mb-6 group-hover:bg-[#006A4E] group-hover:text-white transition-colors">
              <PhoneCall className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">Emergency & Accident Response</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              In the event of hospitalisation, fatal accidents, or serious medical emergencies, consular welfare officers can immediately contact your nominated next of kin in Nigeria or Saudi Arabia.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute top-0 left-0 h-1.5 w-full bg-amber-500"></div>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold mb-6 group-hover:bg-amber-500 group-hover:text-slate-900 transition-colors">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">Employment & Welfare Support</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              Enables intervention in cases of employer abuse, unpaid salaries, contract disputes, passport withholding, or sudden abandonment, ensuring fair labour justice.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden group">
            <div className="absolute top-0 left-0 h-1.5 w-full bg-[#003B2B]"></div>
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center font-bold mb-6 group-hover:bg-[#003B2B] group-hover:text-white transition-colors">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-3">Secure & Confidential Data</h4>
            <p className="text-slate-600 text-sm leading-relaxed">
              Your personal, passport, Iqama and family data are encrypted and stored with the highest security standards, strictly restricted to authorised diplomatic welfare personnel.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="bg-emerald-900 text-white py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black">Are You Living or Working in Saudi Arabia?</h2>
          <p className="text-emerald-200 text-base max-w-2xl mx-auto">
            Take 10 minutes to complete your national worker registration. It secures your official diplomatic recognition and protects your loved ones.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <button
              onClick={() => setCurrentView('register')}
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold px-8 py-4 rounded-xl shadow-lg transition-all"
            >
              Start Registration Now
            </button>
            <button
              onClick={() => setCurrentView('about')}
              className="bg-emerald-800 hover:bg-emerald-700 text-emerald-100 border border-emerald-600 font-semibold px-8 py-4 rounded-xl transition-all"
            >
              Learn More About Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
