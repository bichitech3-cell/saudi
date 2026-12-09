import React, { useState, useEffect } from 'react';
import { WorkerRecord, WelfareIncident, AdminUser, AuditLog } from '../types';
import { fetchAdminDashboardData, createIncident, deleteWorkerRecord } from '../utils/api';
import { EditWorkerModal } from './EditWorkerModal';
import * as XLSX from 'xlsx';
import {
  ShieldCheck, Users, AlertTriangle, FileSpreadsheet, Search, Filter,
  Eye, Printer, Phone, Download, Plus, CheckCircle2, Clock, ShieldAlert,
  LogOut, RefreshCw, ChevronRight, Pencil
} from 'lucide-react';

interface AdminDashboardProps {
  admin: AdminUser;
  onLogout: () => void;
  setCurrentView: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ admin, onLogout, setCurrentView }) => {
  const [activeTab, setActiveTab] = useState<'workers' | 'incidents' | 'stats' | 'audit'>('workers');
  const [workers, setWorkers] = useState<WorkerRecord[]>([]);
  const [incidents, setIncidents] = useState<WelfareIncident[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [employmentFilter, setEmploymentFilter] = useState('');
  const [welfareOnly, setWelfareOnly] = useState(false);
  const [genderTab, setGenderTab] = useState<'All' | 'Male' | 'Female'>('All');

  // Selected Worker Detail Modal
  const [selectedWorker, setSelectedWorker] = useState<WorkerRecord | null>(null);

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

    // Write file
    XLSX.writeFile(wb, `NWSA_Workers_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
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
              <div className="text-xs text-emerald-600 font-bold uppercase">Employed</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{stats.employedWorkers}</div>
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
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('workers')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'workers' ? 'bg-[#006A4E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Worker Database ({workers.length})
            </button>
            <button
              onClick={() => setActiveTab('incidents')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'incidents' ? 'bg-[#006A4E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Emergency & Welfare Incidents ({incidents.length})
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'audit' ? 'bg-[#006A4E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Audit Trail Logs
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setCurrentView('register')}
              className="bg-[#006A4E] hover:bg-[#00553E] text-white px-4 py-2 rounded-lg text-xs font-bold shadow flex items-center"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add New Record
            </button>
            <button
              onClick={handleExportExcel}
              className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-xs font-bold shadow flex items-center"
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" /> Export Excel (.xlsx)
            </button>
            <button
              onClick={() => setShowIncidentModal(true)}
              className="bg-[#004D38] hover:bg-[#003B2B] text-white px-4 py-2 rounded-lg text-xs font-bold shadow flex items-center"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Log Incident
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
