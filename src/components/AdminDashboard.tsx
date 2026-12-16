import React, { useState, useEffect } from 'react';
import { WorkerRecord, WelfareIncident, AdminUser, AuditLog, ReturneeRecord } from '../types';
import { fetchAdminDashboardData, createIncident, deleteWorkerRecord, deleteReturneeRecord } from '../utils/api';
import { EditWorkerModal } from './EditWorkerModal';
import * as XLSX from 'xlsx';
import {
  ShieldCheck, Users, AlertTriangle, FileSpreadsheet, Search, Filter,
  Eye, Printer, Phone, Download, Plus, CheckCircle2, Clock, ShieldAlert,
  LogOut, RefreshCw, ChevronRight, Pencil, HeartHandshake, UserCheck, MessageSquare
} from 'lucide-react';

interface AdminDashboardProps {
  admin: AdminUser;
  onLogout: () => void;
  setCurrentView: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ admin, onLogout, setCurrentView }) => {
  const [activeTab, setActiveTab] = useState<'workers' | 'returnees' | 'incidents' | 'stats' | 'audit'>('workers');
  const [workers, setWorkers] = useState<WorkerRecord[]>([]);
  const [returnees, setReturnees] = useState<ReturneeRecord[]>([]);
  const [incidents, setIncidents] = useState<WelfareIncident[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters & Search for Workers
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [employmentFilter, setEmploymentFilter] = useState('');
  const [welfareOnly, setWelfareOnly] = useState(false);
  const [genderTab, setGenderTab] = useState<'All' | 'Male' | 'Female'>('All');

  // Filters & Search for Returnees
  const [returneeSearch, setReturneeSearch] = useState('');
  const [returneeStateFilter, setReturneeStateFilter] = useState('');
  const [returneeSupportFilter, setReturneeSupportFilter] = useState('');

  // Selected Detail Modals
  const [selectedWorker, setSelectedWorker] = useState<WorkerRecord | null>(null);
  const [selectedReturnee, setSelectedReturnee] = useState<ReturneeRecord | null>(null);

  // Editing Worker Modal
  const [editingWorker, setEditingWorker] = useState<WorkerRecord | null>(null);

  const handleWorkerUpdated = (updated: WorkerRecord) => {
    setWorkers(prev => prev.map(w => w.id === updated.id ? updated : w));
    if (selectedWorker && selectedWorker.id === updated.id) {
      setSelectedWorker(updated);
    }
  };

  // New Incident Modal
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [newIncident, setNewIncident] = useState({
    workerId: '',
    workerName: '',
    category: 'Missing Person' as const,
    location: 'Riyadh',
    description: '',
    reportingPersonName: admin.name,
    reportingPersonContact: '+966 50 111 2233',
    nextOfKinContact: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminDashboardData();
      setWorkers(data.workers);
      setReturnees(data.returnees || []);
      setIncidents(data.incidents);
      setStats(data.stats);
      setAuditLogs(data.auditLogs);
    } catch (err) {
      console.error('Failed to load admin dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtered workers
  const filteredWorkers = workers.filter(w => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match =
        w.id?.toLowerCase().includes(q) ||
        w.personal?.surname?.toLowerCase().includes(q) ||
        w.personal?.firstName?.toLowerCase().includes(q) ||
        w.contact?.primarySaudiMobile?.toLowerCase().includes(q) ||
        w.travel?.passportNumber?.toLowerCase().includes(q) ||
        w.nextOfKin?.fullName?.toLowerCase().includes(q) ||
        w.nextOfKin?.primaryPhone?.toLowerCase().includes(q) ||
        w.nextOfKin?.relationship?.toLowerCase().includes(q) ||
        w.nextOfKin?.stateOfResidence?.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (stateFilter && w.personal?.stateOfOrigin !== stateFilter) return false;
    if (regionFilter && w.contact?.region !== regionFilter) return false;
    if (employmentFilter && w.employment?.employmentStatus !== employmentFilter) return false;
    if (genderTab !== 'All' && w.personal?.gender?.toLowerCase() !== genderTab.toLowerCase()) return false;
    if (welfareOnly && !w.hasWelfareIssue) return false;
    return true;
  });

  // Filtered Returnees (Nigerians returned from Saudi)
  const filteredReturnees = returnees.filter(r => {
    if (returneeSearch) {
      const q = returneeSearch.toLowerCase();
      const match =
        r.id?.toLowerCase().includes(q) ||
        r.personal?.surname?.toLowerCase().includes(q) ||
        r.personal?.firstName?.toLowerCase().includes(q) ||
        (r.personal?.otherNames && r.personal?.otherNames.toLowerCase().includes(q)) ||
        r.personal?.phone?.toLowerCase().includes(q) ||
        (r.personal?.whatsapp && r.personal?.whatsapp.toLowerCase().includes(q)) ||
        r.personal?.currentResidenceState?.toLowerCase().includes(q) ||
        r.personal?.stateOfOrigin?.toLowerCase().includes(q) ||
        r.saudiHistory?.saudiCity?.toLowerCase().includes(q) ||
        r.saudiHistory?.occupationInSaudi?.toLowerCase().includes(q) ||
        r.reintegration?.skillsOrTrade?.toLowerCase().includes(q) ||
        r.reintegration?.supportNeeded?.toLowerCase().includes(q) ||
        r.nextOfKin?.fullName?.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (returneeStateFilter) {
      const st = returneeStateFilter.toLowerCase();
      const resState = (r.personal?.currentResidenceState || '').toLowerCase();
      const origState = (r.personal?.stateOfOrigin || '').toLowerCase();
      if (resState !== st && origState !== st) return false;
    }
    if (returneeSupportFilter) {
      if (!r.reintegration?.supportNeeded?.toLowerCase().includes(returneeSupportFilter.toLowerCase())) {
        return false;
      }
    }
    return true;
  });

  const handleDeleteReturnee = async (id: string) => {
    if (!confirm(`Are you sure you want to delete returnee record ${id}?`)) return;
    try {
      await deleteReturneeRecord(id);
      fetchData();
    } catch (err) {
      alert('Error deleting returnee record');
    }
  };

  // Excel Export Module using xlsx
  const handleExportExcel = () => {
    if (!admin.permissions.canExportExcel) {
      alert('You do not have permission to export records.');
      return;
    }

    const wb = XLSX.utils.book_new();

    // Sheet 1: General Info
    const ws1Data = filteredWorkers.map(w => ({
      'Registration ID': w.id,
      'Surname': w.personal?.surname,
      'First Name': w.personal?.firstName,
      'Other Names': w.personal?.otherNames,
      'Gender': w.personal?.gender,
      'Date of Birth': w.personal?.dateOfBirth,
      'State of Origin': w.personal?.stateOfOrigin,
      'LGA': w.personal?.lga,
      'Town': w.personal?.townOfOrigin,
      'Next of Kin Name': w.nextOfKin?.fullName || 'N/A',
      'Next of Kin Relationship': w.nextOfKin?.relationship || 'N/A',
      'Next of Kin Phone': w.nextOfKin?.primaryPhone || 'N/A',
      'Next of Kin State': w.nextOfKin?.stateOfResidence || 'N/A',
      'Registration Date': w.registrationDate,
      'Status': w.status,
    }));
    const ws1 = XLSX.utils.json_to_sheet(ws1Data);
    XLSX.utils.book_append_sheet(wb, ws1, 'General Information');

    // Sheet 2: Contact Info
    const ws2Data = filteredWorkers.map(w => ({
      'Registration ID': w.id,
      'Full Name': `${w.personal.surname} ${w.personal.firstName}`,
      'Primary Saudi Mobile': w.contact.primarySaudiMobile,
      'WhatsApp Number': w.contact.whatsappNumber,
      'Email': w.contact.email,
      'Saudi Address': w.contact.saudiAddress,
      'City': w.contact.city,
      'Region': w.contact.region,
    }));
    const ws2 = XLSX.utils.json_to_sheet(ws2Data);
    XLSX.utils.book_append_sheet(wb, ws2, 'Contact Information');

    // Sheet 3: Employment Info
    const ws3Data = filteredWorkers.map(w => ({
      'Registration ID': w.id,
      'Full Name': `${w.personal.surname} ${w.personal.firstName}`,
      'Occupation': w.employment.occupation,
      'Employer Name': w.employment.employerName,
      'Employer Phone': w.employment.employerPhone,
      'Workplace Location': w.employment.workplaceLocation,
      'Employment Status': w.employment.employmentStatus,
      'Contract Status': w.employment.contractStatus,
    }));
    const ws3 = XLSX.utils.json_to_sheet(ws3Data);
    XLSX.utils.book_append_sheet(wb, ws3, 'Employment Information');

    // Sheet 4: Next of Kin
    const ws4Data = filteredWorkers.map(w => ({
      'Registration ID': w.id,
      'Worker Name': `${w.personal.surname} ${w.personal.firstName}`,
      'Next of Kin Name': w.nextOfKin.fullName,
      'Relationship': w.nextOfKin.relationship,
      'Primary Phone': w.nextOfKin.primaryPhone,
      'WhatsApp': w.nextOfKin.whatsappNumber,
      'State of Residence': w.nextOfKin.stateOfResidence,
      'Residential Address': w.nextOfKin.residentialAddress,
    }));
    const ws4 = XLSX.utils.json_to_sheet(ws4Data);
    XLSX.utils.book_append_sheet(wb, ws4, 'Next of Kin');

    // Sheet 5: Welfare Cases
    const ws5Data = incidents.map(i => ({
      'Incident ID': i.id,
      'Worker ID': i.workerId,
      'Worker Name': i.workerName,
      'Category': i.category,
      'Date Reported': i.dateReported,
      'Location': i.location,
      'Status': i.status,
      'Action Taken': i.actionTaken,
    }));
    const ws5 = XLSX.utils.json_to_sheet(ws5Data);
    XLSX.utils.book_append_sheet(wb, ws5, 'Welfare Cases');

    // Sheet 6: Returned Citizens (Returnees)
    const ws6Data = returnees.map(r => ({
      'Returnee ID': r.id,
      'Registration Date': r.registrationDate,
      'Full Name': `${r.personal?.surname} ${r.personal?.firstName} ${r.personal?.otherNames || ''}`.trim(),
      'Gender': r.personal?.gender,
      'Date of Birth': r.personal?.dateOfBirth,
      'Nigerian Phone': r.personal?.phone,
      'WhatsApp Number': r.personal?.whatsapp || r.personal?.phone,
      'Email': r.personal?.email || '',
      'State of Origin': r.personal?.stateOfOrigin,
      'Current Residence State': r.personal?.currentResidenceState,
      'Current Address': r.personal?.currentAddress,
      'Former Saudi City': r.saudiHistory?.saudiCity,
      'Occupation in Saudi': r.saudiHistory?.occupationInSaudi,
      'Year Returned': r.saudiHistory?.yearReturned,
      'Duration in Saudi': r.saudiHistory?.durationInSaudi,
      'Pending Claims': r.saudiHistory?.hasPendingClaims ? `Yes: ${r.saudiHistory?.pendingClaimsDescription || ''}` : 'No',
      'Employment in Nigeria': r.reintegration?.currentEmploymentStatus,
      'Skills / Trade': r.reintegration?.skillsOrTrade,
      'Support Requested': r.reintegration?.supportNeeded,
      'Next of Kin Name': r.nextOfKin?.fullName || 'N/A',
      'Next of Kin Phone': r.nextOfKin?.phone || 'N/A',
      'Next of Kin Relationship': r.nextOfKin?.relationship || 'N/A',
      'Status': r.status,
    }));
    const ws6 = XLSX.utils.json_to_sheet(ws6Data);
    XLSX.utils.book_append_sheet(wb, ws6, 'Returned Citizens');

    // Write file
    XLSX.writeFile(wb, `NWSA_Citizens_and_Workers_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createIncident(newIncident);
      setShowIncidentModal(false);
      fetchData();
    } catch (err) {
      alert('Error creating incident');
    }
  };

  const handleDeleteWorker = async (id: string) => {
    if (!confirm(`Are you sure you want to delete worker record ${id}?`)) return;
    try {
      await deleteWorkerRecord(id);
      fetchData();
    } catch (err) {
      alert('Error deleting record');
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen">
      {/* Top Header */}
      <header className="bg-[#002B1D] text-white shadow border-b border-[#006A4E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-[#006A4E] text-amber-300 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg">ADMINISTRATIVE & WELFARE DASHBOARD</h1>
              <p className="text-xs text-emerald-300">Logged in as: <span className="text-amber-300 font-semibold">{admin.name} ({admin.role})</span></p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={fetchData}
              className="bg-[#004D38] hover:bg-[#00553E] text-emerald-100 px-3 py-2 rounded-lg text-xs font-semibold flex items-center"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              onClick={onLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center shadow"
            >
              <LogOut className="w-3.5 h-3.5 mr-1.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="text-xs text-slate-500 font-bold uppercase">Total Workers</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{stats.totalWorkers}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="text-xs text-blue-600 font-bold uppercase">Male Workers</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{stats.maleWorkers}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="text-xs text-pink-600 font-bold uppercase">Female Workers</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{stats.femaleWorkers}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="text-xs text-teal-700 font-bold uppercase">Returned Citizens</div>
              <div className="text-2xl font-black text-teal-800 mt-1">{returnees.length}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="text-xs text-amber-600 font-bold uppercase">Welfare Cases</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{stats.welfareCases}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <div className="text-xs text-red-600 font-bold uppercase">Emergencies</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{stats.emergencyCasesCount}</div>
            </div>
          </div>
        )}

        {/* Navigation Tabs & Excel Export Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab('workers')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'workers' ? 'bg-[#006A4E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Worker Database ({workers.length})
            </button>
            <button
              onClick={() => setActiveTab('returnees')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'returnees' ? 'bg-[#006A4E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Returned Citizens ({returnees.length})
            </button>
            <button
              onClick={() => setActiveTab('incidents')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'incidents' ? 'bg-[#006A4E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Emergency Incidents ({incidents.length})
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'audit' ? 'bg-[#006A4E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Audit Trail Logs
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setCurrentView('register')}
              className="bg-[#006A4E] hover:bg-[#00553E] text-white px-3 py-2 rounded-lg text-xs font-bold shadow flex items-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Worker
            </button>
            <button
              onClick={() => setCurrentView('returnee-register')}
              className="bg-teal-700 hover:bg-teal-800 text-white px-3 py-2 rounded-lg text-xs font-bold shadow flex items-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Register Returnee
            </button>
            <button
              onClick={handleExportExcel}
              className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-2 rounded-lg text-xs font-bold shadow flex items-center cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> Export Excel
            </button>
            <button
              onClick={() => setShowIncidentModal(true)}
              className="bg-[#004D38] hover:bg-[#003B2B] text-white px-3 py-2 rounded-lg text-xs font-bold shadow flex items-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Log Incident
            </button>
          </div>
        </div>

        {/* TAB 1: WORKER DATABASE */}
        {activeTab === 'workers' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden space-y-4">
            {/* Gender Separation Sub-Tabs */}
            <div className="flex border-b border-slate-200 px-6 pt-4 bg-slate-50/80 space-x-6">
              <button
                onClick={() => setGenderTab('All')}
                className={`pb-3 text-xs font-bold border-b-2 transition-colors ${
                  genderTab === 'All'
                    ? 'border-[#006A4E] text-[#006A4E]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                All Workers ({workers.length})
              </button>
              <button
                onClick={() => setGenderTab('Male')}
                className={`pb-3 text-xs font-bold border-b-2 transition-colors ${
                  genderTab === 'Male'
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                Male Workers List ({workers.filter(w => w.personal.gender === 'Male').length})
              </button>
              <button
                onClick={() => setGenderTab('Female')}
                className={`pb-3 text-xs font-bold border-b-2 transition-colors ${
                  genderTab === 'Female'
                    ? 'border-pink-600 text-pink-700'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                Female Workers List ({workers.filter(w => w.personal.gender === 'Female').length})
              </button>
            </div>

            {/* Search & Filters Bar */}
            <div className="p-6 border-b border-slate-200 bg-slate-50 grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search worker, phone, passport, next of kin, ID..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div>
                <select
                  value={stateFilter}
                  onChange={e => setStateFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                >
                  <option value="">All Nigerian States</option>
                  <option value="Anambra">Anambra</option>
                  <option value="Kano">Kano</option>
                  <option value="Oyo">Oyo</option>
                  <option value="Borno">Borno</option>
                  <option value="Enugu">Enugu</option>
                  <option value="Lagos">Lagos</option>
                </select>
              </div>

              <div>
                <select
                  value={regionFilter}
                  onChange={e => setRegionFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                >
                  <option value="">All Saudi Regions</option>
                  <option value="Riyadh Province">Riyadh Province</option>
                  <option value="Makkah Province (Jeddah/Makkah)">Makkah Province</option>
                  <option value="Eastern Province (Dammam/Khobar)">Eastern Province</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <label className="text-xs font-semibold text-slate-700 flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={welfareOnly}
                    onChange={e => setWelfareOnly(e.target.checked)}
                    className="mr-2 h-4 w-4 rounded text-[#006A4E]"
                  />
                  Welfare Flagged Only
                </label>
              </div>
            </div>

            {/* Workers Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-200">
                    <th className="p-4">Reg ID</th>
                    <th className="p-4">Full Name</th>
                    <th className="p-4">State</th>
                    <th className="p-4">Saudi City & Mobile</th>
                    <th className="p-4">Occupation</th>
                    <th className="p-4 bg-amber-50 text-amber-900 border-x border-amber-200">Next of Kin (Nigeria)</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredWorkers.map(w => (
                    <tr key={w.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-mono font-bold text-[#006A4E] whitespace-nowrap">{w.id}</td>
                      <td className="p-4 font-bold text-slate-900 whitespace-nowrap">{w.personal?.surname} {w.personal?.firstName}</td>
                      <td className="p-4 text-slate-600 whitespace-nowrap">{w.personal?.stateOfOrigin}</td>
                      <td className="p-4 text-slate-600 whitespace-nowrap">
                        <div className="font-medium text-slate-800">{w.contact?.city}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{w.contact?.primarySaudiMobile}</div>
                      </td>
                      <td className="p-4 text-slate-600">{w.employment?.occupation}</td>
                      <td className="p-4 bg-amber-50/60 border-x border-amber-200/80">
                        {w.nextOfKin?.fullName ? (
                          <div className="space-y-1 min-w-[210px]">
                            <div className="font-bold text-slate-900 flex items-center flex-wrap gap-1">
                              <span>{w.nextOfKin.fullName}</span>
                              {w.nextOfKin.relationship && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-200/90 text-amber-900 font-semibold">
                                  {w.nextOfKin.relationship}
                                </span>
                              )}
                            </div>
                            <div className="text-slate-700 font-mono text-[11px] flex items-center">
                              <Phone className="w-3 h-3 mr-1 text-amber-700 shrink-0" />
                              <span>{w.nextOfKin.primaryPhone || 'No Phone'}</span>
                            </div>
                            {(w.nextOfKin.stateOfResidence || w.nextOfKin.residentialAddress) && (
                              <div className="text-[11px] text-slate-500 truncate max-w-[220px]" title={`${w.nextOfKin.residentialAddress || ''}${w.nextOfKin.stateOfResidence ? `, ${w.nextOfKin.stateOfResidence} State` : ''}`}>
                                {w.nextOfKin.residentialAddress ? `${w.nextOfKin.residentialAddress}, ` : ''}{w.nextOfKin.stateOfResidence ? `${w.nextOfKin.stateOfResidence} State` : ''}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Not provided</span>
                        )}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                          w.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                          w.status === 'Flagged' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {w.status}
                        </span>
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => setSelectedWorker(w)}
                            className="bg-[#006A4E] hover:bg-[#00553E] text-white px-2.5 py-1.5 rounded-lg font-semibold flex items-center text-[11px] cursor-pointer"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1" /> View
                          </button>
                          <button
                            onClick={() => setEditingWorker(w)}
                            className="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-lg font-semibold flex items-center text-[11px] cursor-pointer"
                            title="Edit and correct information"
                          >
                            <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteWorker(w.id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-lg font-semibold flex items-center text-[11px] cursor-pointer"
                            title="Delete record"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: RETURNED CITIZENS */}
        {activeTab === 'returnees' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden space-y-4">
            {/* Top Info Banner for Returnees */}
            <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-teal-100 text-teal-800">
                    <HeartHandshake className="w-5 h-5" />
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    Returned Nigerian Citizens Database ({returnees.length})
                  </h3>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  Nigerians returned from Saudi Arabia registered for government contact, empowerment programs, and consular support.
                </p>
              </div>

              <button
                onClick={() => setCurrentView('returnee-register')}
                className="bg-teal-700 hover:bg-teal-800 text-white px-3.5 py-2 rounded-lg text-xs font-bold shadow flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Register New Returnee
              </button>
            </div>

            {/* Returnees Search & Filters Bar */}
            <div className="p-6 border-b border-slate-200 bg-slate-50 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={returneeSearch}
                  onChange={e => setReturneeSearch(e.target.value)}
                  placeholder="Search name, phone, WhatsApp, Saudi city, skill, ID..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                />
              </div>

              <div>
                <select
                  value={returneeStateFilter}
                  onChange={e => setReturneeStateFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                >
                  <option value="">All Nigerian States of Residence</option>
                  <option value="Kano">Kano</option>
                  <option value="Kaduna">Kaduna</option>
                  <option value="Lagos">Lagos</option>
                  <option value="Abuja">FCT - Abuja</option>
                  <option value="Oyo">Oyo</option>
                  <option value="Borno">Borno</option>
                  <option value="Sokoto">Sokoto</option>
                  <option value="Katsina">Katsina</option>
                  <option value="Jigawa">Jigawa</option>
                  <option value="Bauchi">Bauchi</option>
                  <option value="Anambra">Anambra</option>
                  <option value="Edo">Edo</option>
                  <option value="Rivers">Rivers</option>
                </select>
              </div>

              <div>
                <select
                  value={returneeSupportFilter}
                  onChange={e => setReturneeSupportFilter(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#006A4E]"
                >
                  <option value="">All Support Categories</option>
                  <option value="Employment">Job Placement / Employment</option>
                  <option value="Business">Small Business Grant / Loan</option>
                  <option value="Training">Vocational Skills / Training</option>
                  <option value="Unpaid">Unpaid Saudi Salaries / Claims</option>
                  <option value="Medical">Medical / Welfare Assistance</option>
                </select>
              </div>
            </div>

            {/* Returnees Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-200">
                    <th className="p-4">Returnee ID</th>
                    <th className="p-4">Full Name</th>
                    <th className="p-4">Nigerian Contact</th>
                    <th className="p-4">Current Residence</th>
                    <th className="p-4">Saudi Experience</th>
                    <th className="p-4">Skills & Support Needed</th>
                    <th className="p-4 bg-amber-50 text-amber-900 border-x border-amber-200">Next of Kin</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredReturnees.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500">
                        No returned citizen records found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredReturnees.map(r => (
                      <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 font-mono font-bold text-teal-800 whitespace-nowrap">
                          {r.id}
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <div className="font-bold text-slate-900">
                            {r.personal.surname} {r.personal.firstName} {r.personal.otherNames || ''}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {r.personal.gender} • Origin: {r.personal.stateOfOrigin || 'N/A'}
                          </div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <a
                            href={`tel:${r.personal.phone}`}
                            className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3 text-emerald-600" />
                            {r.personal.phone}
                          </a>
                          {r.personal.whatsapp && (
                            <a
                              href={`https://wa.me/${r.personal.whatsapp.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] text-teal-600 hover:underline flex items-center gap-1 mt-0.5"
                            >
                              <MessageSquare className="w-3 h-3 text-teal-600" />
                              WhatsApp: {r.personal.whatsapp}
                            </a>
                          )}
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-slate-800">
                            {r.personal.currentResidenceState} State
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                            {r.personal.currentAddress || 'No street address specified'}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-slate-800">
                            {r.saudiHistory.saudiCity} ({r.saudiHistory.occupationInSaudi || 'N/A'})
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Returned: <span className="font-semibold text-slate-700">{r.saudiHistory.yearReturned}</span>
                            {r.saudiHistory.hasPendingClaims && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded-sm bg-amber-100 text-amber-800 font-bold text-[10px]">
                                Has Unpaid Claims
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-blue-700">
                            {r.reintegration.supportNeeded}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Skills: {r.reintegration.skillsOrTrade || 'General'}
                          </div>
                        </td>
                        <td className="p-4 bg-amber-50/60 border-x border-amber-200/80">
                          {r.nextOfKin?.fullName ? (
                            <div className="space-y-0.5 min-w-[180px]">
                              <div className="font-bold text-slate-900">
                                {r.nextOfKin.fullName}
                                {r.nextOfKin.relationship && (
                                  <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] bg-amber-200/90 text-amber-900 font-semibold">
                                    {r.nextOfKin.relationship}
                                  </span>
                                )}
                              </div>
                              <div className="text-slate-700 font-mono text-[11px] flex items-center">
                                <Phone className="w-3 h-3 mr-1 text-amber-700 shrink-0" />
                                <span>{r.nextOfKin.phone || 'No Phone'}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">No contact provided</span>
                          )}
                        </td>
                        <td className="p-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => setSelectedReturnee(r)}
                              className="bg-teal-700 hover:bg-teal-800 text-white px-2.5 py-1.5 rounded-lg font-semibold flex items-center text-[11px] cursor-pointer"
                              title="View full record"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" /> View
                            </button>
                            <button
                              onClick={() => handleDeleteReturnee(r.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded-lg font-semibold flex items-center text-[11px] cursor-pointer"
                              title="Delete record"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: INCIDENTS */}
        {activeTab === 'incidents' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
            <h3 className="text-lg font-bold text-slate-900">Emergency & Welfare Incident Management</h3>
            <div className="space-y-4">
              {incidents.map(inc => (
                <div key={inc.id} className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-3 gap-2">
                    <div>
                      <span className="font-mono font-bold text-red-600 mr-3">{inc.id}</span>
                      <span className="bg-red-100 text-red-800 px-2.5 py-1 rounded-full text-xs font-bold">{inc.category}</span>
                      <span className="text-xs text-slate-500 ml-3">Reported: {inc.dateReported}</span>
                    </div>
                    <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-bold">
                      {inc.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div><strong className="text-slate-600">Worker:</strong> {inc.workerName} ({inc.workerId})</div>
                    <div><strong className="text-slate-600">Location:</strong> {inc.location}</div>
                    <div><strong className="text-slate-600">Reporter:</strong> {inc.reportingPersonName} ({inc.reportingPersonContact})</div>
                    <div><strong className="text-slate-600">Next of Kin Contact:</strong> {inc.nextOfKinContact}</div>
                  </div>

                  <div className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200">
                    <strong>Description:</strong> {inc.description}
                  </div>

                  <div className="text-xs text-emerald-800 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                    <strong>Action Taken:</strong> {inc.actionTaken}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: AUDIT TRAIL */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Administrative Audit Trail Logs</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase font-bold border-b border-slate-200">
                    <th className="p-3">Log ID</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Admin Name</th>
                    <th className="p-3">Action</th>
                    <th className="p-3">Details</th>
                    <th className="p-3">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {auditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono text-slate-500">{log.id}</td>
                      <td className="p-3 text-slate-600">{log.timestamp}</td>
                      <td className="p-3 font-bold text-slate-900">{log.adminName}</td>
                      <td className="p-3 font-mono text-[#006A4E]">{log.action}</td>
                      <td className="p-3 text-slate-700">{log.details}</td>
                      <td className="p-3 text-slate-500 font-mono">{log.ipAddress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Worker Profile Detail Modal */}
        {selectedWorker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {selectedWorker.personal.surname} {selectedWorker.personal.firstName} {selectedWorker.personal.otherNames}
                  </h3>
                  <p className="text-xs text-[#006A4E] font-mono font-bold">ID: {selectedWorker.id}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setEditingWorker(selectedWorker)}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center cursor-pointer shadow-sm"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit Record
                  </button>
                  <button
                    onClick={() => setSelectedWorker(null)}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 border-b border-slate-200 pb-1">Personal Details</div>
                  <div><strong className="text-slate-500">Gender / DOB:</strong> {selectedWorker.personal.gender} ({selectedWorker.personal.dateOfBirth})</div>
                  <div><strong className="text-slate-500">State of Origin:</strong> {selectedWorker.personal.stateOfOrigin} State ({selectedWorker.personal.lga} LGA)</div>
                  <div><strong className="text-slate-500">Passport Number:</strong> {selectedWorker.travel.passportNumber}</div>
                  <div><strong className="text-slate-500">Arrival Date:</strong> {selectedWorker.travel.dateOfArrival || 'N/A'}</div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 border-b border-slate-200 pb-1">Contact & Employment</div>
                  <div><strong className="text-slate-500">Saudi Mobile:</strong> {selectedWorker.contact.primarySaudiMobile}</div>
                  <div><strong className="text-slate-500">WhatsApp:</strong> {selectedWorker.contact.whatsappNumber}</div>
                  <div><strong className="text-slate-500">Address:</strong> {selectedWorker.contact.saudiAddress}, {selectedWorker.contact.city}</div>
                  <div><strong className="text-slate-500">Employer:</strong> {selectedWorker.employment.employerName} ({selectedWorker.employment.occupation})</div>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs space-y-2">
                <div className="font-bold text-amber-900 border-b border-amber-200 pb-1">Next of Kin (Nigeria)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div><strong className="text-amber-800">Name:</strong> {selectedWorker.nextOfKin.fullName} ({selectedWorker.nextOfKin.relationship})</div>
                  <div><strong className="text-amber-800">Phone:</strong> {selectedWorker.nextOfKin.primaryPhone}</div>
                  <div><strong className="text-amber-800">Address:</strong> {selectedWorker.nextOfKin.residentialAddress}, {selectedWorker.nextOfKin.stateOfResidence} State</div>
                  <div><strong className="text-amber-800">WhatsApp:</strong> {selectedWorker.nextOfKin.whatsappNumber}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Returnee Profile Detail Modal */}
        {selectedReturnee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[11px] font-bold">
                      Returned Citizen
                    </span>
                    <span className="text-xs text-slate-500">Registered: {selectedReturnee.registrationDate}</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">
                    {selectedReturnee.personal.surname} {selectedReturnee.personal.firstName} {selectedReturnee.personal.otherNames || ''}
                  </h3>
                  <p className="text-xs text-teal-700 font-mono font-bold">ID: {selectedReturnee.id}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <a
                    href={`tel:${selectedReturnee.personal.phone}`}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center cursor-pointer shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5 mr-1.5" /> Call Citizen
                  </a>
                  {selectedReturnee.personal.whatsapp && (
                    <a
                      href={`https://wa.me/${selectedReturnee.personal.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center cursor-pointer shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5 mr-1.5" /> WhatsApp
                    </a>
                  )}
                  <button
                    onClick={() => setSelectedReturnee(null)}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* 1. Personal & Contact */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-teal-700" />
                    Personal & Nigerian Contact
                  </div>
                  <div><strong className="text-slate-500">Gender / DOB:</strong> {selectedReturnee.personal.gender} ({selectedReturnee.personal.dateOfBirth || 'Not provided'})</div>
                  <div><strong className="text-slate-500">State of Origin:</strong> {selectedReturnee.personal.stateOfOrigin || 'N/A'} {selectedReturnee.personal.lga ? `(${selectedReturnee.personal.lga} LGA)` : ''}</div>
                  <div><strong className="text-slate-500">Active Nigerian Phone:</strong> <span className="font-mono font-bold text-emerald-800">{selectedReturnee.personal.phone}</span></div>
                  <div><strong className="text-slate-500">WhatsApp:</strong> <span className="font-mono text-teal-700">{selectedReturnee.personal.whatsapp || selectedReturnee.personal.phone}</span></div>
                  <div><strong className="text-slate-500">Current Nigerian Residence:</strong> {selectedReturnee.personal.currentResidenceState} State</div>
                  <div><strong className="text-slate-500">Address / Landmark:</strong> {selectedReturnee.personal.currentAddress || 'N/A'}</div>
                  {selectedReturnee.personal.email && (
                    <div><strong className="text-slate-500">Email:</strong> {selectedReturnee.personal.email}</div>
                  )}
                </div>

                {/* 2. Saudi Arabia Work History */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-teal-700" />
                    Saudi Work History
                  </div>
                  <div><strong className="text-slate-500">City in Saudi Arabia:</strong> {selectedReturnee.saudiHistory.saudiCity}</div>
                  <div><strong className="text-slate-500">Occupation in Saudi:</strong> {selectedReturnee.saudiHistory.occupationInSaudi || 'N/A'}</div>
                  <div><strong className="text-slate-500">Year Returned:</strong> {selectedReturnee.saudiHistory.yearReturned}</div>
                  <div><strong className="text-slate-500">Duration in Saudi:</strong> {selectedReturnee.saudiHistory.durationInSaudi || 'N/A'}</div>
                  <div><strong className="text-slate-500">Former Passport No:</strong> {selectedReturnee.saudiHistory.passportNumber || 'N/A'}</div>
                </div>
              </div>

              {/* Unpaid benefits / claims */}
              {selectedReturnee.saudiHistory.hasPendingClaims && (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs space-y-1.5">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Pending Claims / Unpaid Saudi Salaries or Gratuity Reported
                  </div>
                  <p className="text-amber-800 font-medium">
                    {selectedReturnee.saudiHistory.pendingClaimsDescription || 'Citizen indicated unpaid wages or end-of-service entitlements from Saudi employer.'}
                  </p>
                </div>
              )}

              {/* 3. Reintegration & Support */}
              <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200 text-xs space-y-2">
                <div className="font-bold text-blue-900 border-b border-blue-200 pb-1 flex items-center gap-1.5">
                  <HeartHandshake className="w-4 h-4 text-blue-700" />
                  Reintegration Needs & Skills
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div><strong className="text-blue-800">Current Employment in Nigeria:</strong> {selectedReturnee.reintegration.currentEmploymentStatus}</div>
                  <div><strong className="text-blue-800">Skills / Trade Expertise:</strong> {selectedReturnee.reintegration.skillsOrTrade || 'General'}</div>
                  <div className="sm:col-span-2">
                    <strong className="text-blue-800">Primary Support Requested:</strong>{' '}
                    <span className="font-bold text-blue-900 underline">{selectedReturnee.reintegration.supportNeeded}</span>
                  </div>
                  {selectedReturnee.reintegration.notes && (
                    <div className="sm:col-span-2 text-slate-700 bg-white/80 p-2.5 rounded-lg border border-blue-200">
                      <strong>Citizen's Note:</strong> {selectedReturnee.reintegration.notes}
                    </div>
                  )}
                </div>
              </div>

              {/* 4. Next of Kin */}
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-xs space-y-2">
                <div className="font-bold text-amber-900 border-b border-amber-200 pb-1">
                  Alternative Family Contact / Next of Kin in Nigeria
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div><strong className="text-amber-800">Full Name:</strong> {selectedReturnee.nextOfKin.fullName || 'N/A'} ({selectedReturnee.nextOfKin.relationship || 'N/A'})</div>
                  <div>
                    <strong className="text-amber-800">Phone:</strong>{' '}
                    {selectedReturnee.nextOfKin.phone ? (
                      <a href={`tel:${selectedReturnee.nextOfKin.phone}`} className="font-mono font-bold text-emerald-800 hover:underline">
                        {selectedReturnee.nextOfKin.phone}
                      </a>
                    ) : 'N/A'}
                  </div>
                  <div className="sm:col-span-2"><strong className="text-amber-800">Town / Address:</strong> {selectedReturnee.nextOfKin.address || 'N/A'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Log Incident Modal */}
        {showIncidentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 space-y-6">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-3">Log Welfare Incident Report</h3>
              <form onSubmit={handleCreateIncident} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Worker Full Name *</label>
                  <input
                    type="text"
                    value={newIncident.workerName}
                    onChange={e => setNewIncident({ ...newIncident, workerName: e.target.value })}
                    placeholder="Worker name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Worker Registration ID</label>
                  <input
                    type="text"
                    value={newIncident.workerId}
                    onChange={e => setNewIncident({ ...newIncident, workerId: e.target.value })}
                    placeholder="e.g. NWSA-2026-000001"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={newIncident.category}
                    onChange={e => setNewIncident({ ...newIncident, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  >
                    <option value="Missing Person">Missing Person</option>
                    <option value="Death">Death</option>
                    <option value="Hospitalisation">Hospitalisation</option>
                    <option value="Arrest or Detention">Arrest or Detention</option>
                    <option value="Workplace Abuse">Workplace Abuse</option>
                    <option value="Unpaid Salary">Unpaid Salary</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Description *</label>
                  <textarea
                    value={newIncident.description}
                    onChange={e => setNewIncident({ ...newIncident, description: e.target.value })}
                    placeholder="Incident description..."
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowIncidentModal(false)}
                    className="px-4 py-2 bg-slate-200 rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-[#006A4E] text-white rounded-xl font-bold shadow"
                  >
                    Save Incident
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Worker Modal */}
        {editingWorker && (
          <EditWorkerModal
            worker={editingWorker}
            isOpen={!!editingWorker}
            onClose={() => setEditingWorker(null)}
            onSave={handleWorkerUpdated}
          />
        )}
      </div>
    </div>
  );
};
