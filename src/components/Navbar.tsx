import React from 'react';
import { ShieldCheck, PhoneCall, UserCheck, FileText, Home as HomeIcon, Info, Mail, Lock, User, HeartHandshake, Pencil } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  isAdminLoggedIn: boolean;
  isWorkerLoggedIn: boolean;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  isAdminLoggedIn,
  isWorkerLoggedIn,
  onLogout,
}) => {
  const [logoClicks, setLogoClicks] = React.useState(0);
  const handleLogoClick = () => {
    const nextClicks = logoClicks + 1;
    if (nextClicks >= 3) {
      setLogoClicks(0);
      setCurrentView('admin-login');
    } else {
      setLogoClicks(nextClicks);
      setCurrentView('home');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#006A4E] text-white shadow-lg border-b-4 border-[#008751]">
      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo & Title */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={handleLogoClick}
          >
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-md border-2 border-amber-400 group-hover:scale-105 transition-transform">
              <div className="text-center font-bold text-[#006A4E]">
                <ShieldCheck className="w-7 h-7 mx-auto text-[#006A4E]" />
              </div>
            </div>
            <div>
              <div className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center">
                NIGERIAN WORKERS <span className="text-amber-400 ml-1.5">IN SAUDI ARABIA</span>
              </div>
              <div className="text-xs text-emerald-100 font-medium tracking-wide">
                National Workers Registration, Welfare & Emergency Portal
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <button
              onClick={() => setCurrentView('home')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'home' ? 'bg-[#00553E] text-amber-300 shadow-inner' : 'text-emerald-100 hover:bg-[#00553E]'
              }`}
            >
              <HomeIcon className="w-4 h-4 mr-1.5" /> Home
            </button>

            <button
              onClick={() => setCurrentView('about')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'about' ? 'bg-[#00553E] text-amber-300 shadow-inner' : 'text-emerald-100 hover:bg-[#00553E]'
              }`}
            >
              <Info className="w-4 h-4 mr-1.5" /> About Us
            </button>

            <button
              onClick={() => setCurrentView('register')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'register' ? 'bg-[#00553E] text-amber-300 shadow-inner' : 'text-emerald-100 hover:bg-[#00553E]'
              }`}
            >
              <FileText className="w-4 h-4 mr-1.5" /> Register
            </button>

            <button
              onClick={() => setCurrentView('returnee-register')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'returnee-register' ? 'bg-amber-400 text-slate-900 font-bold shadow-md' : 'text-amber-300 bg-[#004D38] hover:bg-[#00553E] border border-amber-400/40'
              }`}
              title="Registration form for Nigerians who came back from Saudi Arabia"
            >
              <HeartHandshake className="w-4 h-4 mr-1.5 text-amber-400" /> Returned Citizens
            </button>

            <button
              onClick={() => setCurrentView('returnee-edit')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'returnee-edit' ? 'bg-amber-400 text-slate-900 font-bold shadow-md' : 'text-amber-300 bg-[#004D38] hover:bg-[#00553E] border border-amber-400/40'
              }`}
              title="Edit your submitted returnee record"
            >
              <Pencil className="w-4 h-4 mr-1.5 text-amber-300" /> Edit Returnee
            </button>

            <button
              onClick={() => setCurrentView('verify')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'verify' ? 'bg-[#00553E] text-amber-300 shadow-inner' : 'text-emerald-100 hover:bg-[#00553E]'
              }`}
            >
              <UserCheck className="w-4 h-4 mr-1.5" /> Verify
            </button>

            <button
              onClick={() => setCurrentView('emergency')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'emergency' ? 'bg-amber-500 text-slate-900 font-bold shadow' : 'bg-red-600/90 text-white hover:bg-red-700'
              }`}
            >
              <PhoneCall className="w-4 h-4 mr-1.5" /> Emergency
            </button>

            <button
              onClick={() => setCurrentView('contact')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer ${
                currentView === 'contact' ? 'bg-[#00553E] text-amber-300 shadow-inner' : 'text-emerald-100 hover:bg-[#00553E]'
              }`}
            >
              <Mail className="w-4 h-4 mr-1.5" /> Contact
            </button>
          </nav>

          {/* Auth Actions (Worker Portal / Admin Login) */}
          <div className="hidden lg:flex items-center space-x-3">
            {isWorkerLoggedIn ? (
              <div className="flex items-center space-x-2 bg-[#00553E] px-3 py-1.5 rounded-lg border border-emerald-500/50">
                <User className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-medium text-emerald-100">Worker Portal</span>
                <button
                  onClick={onLogout}
                  className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded ml-2"
                >
                  Logout
                </button>
              </div>
            ) : isAdminLoggedIn ? (
              <div className="flex items-center space-x-2 bg-[#00553E] px-3 py-1.5 rounded-lg border border-amber-400/50">
                <Lock className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-medium text-amber-300">Admin Dashboard</span>
                <button
                  onClick={onLogout}
                  className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded ml-2"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentView('worker-login')}
                  className="px-3 py-2 text-xs font-semibold bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg border border-emerald-600 transition-colors"
                >
                  Worker Login
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            <span className="text-xs text-emerald-100 font-medium">NWSA</span>
          </div>
        </div>
      </div>
    </header>
  );
};
