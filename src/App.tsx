/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './components/Home';
import { About } from './components/About';
import { RegisterWizard } from './components/RegisterWizard';
import { VerifyRegistration } from './components/VerifyRegistration';
import { EmergencyAssistance } from './components/EmergencyAssistance';
import { ContactUs } from './components/ContactUs';
import { WorkerPortal } from './components/WorkerPortal';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { ReturneeRegister } from './components/ReturneeRegister';
import { ReturneeSelfService } from './components/ReturneeSelfService';
import { AdminUser } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [isWorkerLoggedIn, setIsWorkerLoggedIn] = useState(false);

  const handleAdminLoginSuccess = (admin: AdminUser) => {
    setCurrentAdmin(admin);
    setIsAdminLoggedIn(true);
    setCurrentView('admin-dashboard');
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setCurrentAdmin(null);
    setIsWorkerLoggedIn(false);
    setCurrentView('home');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-[#006A4E] selection:text-white">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        isAdminLoggedIn={isAdminLoggedIn}
        isWorkerLoggedIn={isWorkerLoggedIn}
        onLogout={handleLogout}
      />

      <main className="flex-grow">
        {currentView === 'home' && <Home setCurrentView={setCurrentView} />}
        {currentView === 'about' && <About />}
        {currentView === 'register' && <RegisterWizard />}
        {currentView === 'returnee-register' && (
          <ReturneeRegister onBackToHome={() => setCurrentView('home')} />
        )}
        {currentView === 'returnee-edit' && (
          <ReturneeSelfService onBackToHome={() => setCurrentView('home')} />
        )}
        {currentView === 'verify' && <VerifyRegistration />}
        {currentView === 'emergency' && <EmergencyAssistance />}
        {currentView === 'contact' && <ContactUs />}
        {currentView === 'worker-login' && (
          <WorkerPortal
            onLogout={() => {
              setIsWorkerLoggedIn(false);
              setCurrentView('home');
            }}
          />
        )}
        {currentView === 'admin-login' && !isAdminLoggedIn && (
          <AdminLogin onLoginSuccess={handleAdminLoginSuccess} />
        )}
        {currentView === 'admin-dashboard' && isAdminLoggedIn && currentAdmin && (
          <AdminDashboard admin={currentAdmin} onLogout={handleLogout} setCurrentView={setCurrentView} />
        )}
      </main>

      <Footer />
    </div>
  );
}
