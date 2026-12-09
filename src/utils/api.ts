import { INITIAL_WORKERS, INITIAL_INCIDENTS, INITIAL_ADMINS, INITIAL_AUDIT_LOGS } from '../data/seedData';
import type { WorkerRecord, WelfareIncident, AdminUser, AuditLog } from '../types';

const STORAGE_KEY = 'nwsa_portal_store_v1';

interface LocalStore {
  workers: WorkerRecord[];
  incidents: WelfareIncident[];
  admins: AdminUser[];
  auditLogs: AuditLog[];
  nextWorkerSeq: number;
}

function getInitialStore(): LocalStore {
  const maxSeq = INITIAL_WORKERS.reduce((max, w) => {
    const num = parseInt(w.id.split('-').pop() || '0', 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);

  return {
    workers: [...INITIAL_WORKERS],
    incidents: [...INITIAL_INCIDENTS],
    admins: [...INITIAL_ADMINS],
    auditLogs: [...INITIAL_AUDIT_LOGS],
    nextWorkerSeq: maxSeq + 1,
  };
}

function loadStore(): LocalStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const initial = getInitialStore();
    const aiSeedIds = ['NWSA-2026-000001', 'NWSA-2026-000002', 'NWSA-2026-000003', 'NWSA-2026-000004'];
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    let workers = Array.isArray(parsed.workers) ? parsed.workers : initial.workers;
    workers = workers.filter((w: any) => !aiSeedIds.includes(w.id));
    return {
      workers,
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : initial.incidents,
      admins: Array.isArray(parsed.admins) ? parsed.admins : initial.admins,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : initial.auditLogs,
      nextWorkerSeq: typeof parsed.nextWorkerSeq === 'number' ? parsed.nextWorkerSeq : initial.nextWorkerSeq,
    };
  } catch {
    return getInitialStore();
  }
}

function saveStore(store: LocalStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

function appendAudit(store: LocalStore, adminName: string, action: string, details: string, targetId?: string): void {
  store.auditLogs.unshift({
    id: `AUD-${Date.now().toString().slice(-5)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    adminName,
    action,
    details,
    targetRecordId: targetId,
    ipAddress: '127.0.0.1',
  });
}

async function tryApiFetch<T>(
  url: string,
  options?: RequestInit
): Promise<{ handled: true; data: T } | { handled: false }> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    const rawText = await res.text();
    let parsed: any = null;
    try {
      parsed = rawText ? JSON.parse(rawText) : null;
    } catch {
      parsed = null;
    }

    const isJsonResponse = contentType.includes('application/json') || parsed !== null;

    if ((res.status === 404 || res.status === 405) && !isJsonResponse) {
      return { handled: false };
    }

    if (!res.ok) {
      throw new Error(parsed?.error || `Server error (${res.status}). Could not complete request. Please try again.`);
    }

    if (!isJsonResponse) {
      return { handled: false };
    }

    return { handled: true, data: parsed as T };
  } catch (err: any) {
    if (err instanceof TypeError) {
      return { handled: false };
    }
    throw err;
  }
}

export async function registerWorker(formData: any): Promise<WorkerRecord> {
  const apiResult = await tryApiFetch<WorkerRecord>('/api/workers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });

  const store = loadStore();

  if (apiResult.handled) {
    if (!apiResult.data || !apiResult.data.id) {
      throw new Error('Unexpected response from server. Please try again.');
    }
    // Also sync to client localStorage store
    if (!store.workers.some(w => w.id === apiResult.data.id)) {
      store.workers.unshift(apiResult.data);
      store.nextWorkerSeq = Math.max(store.nextWorkerSeq, parseInt(apiResult.data.id.split('-').pop() || '0', 10) + 1);
      saveStore(store);
    }
    return apiResult.data;
  }

  const passportNo = formData.travel?.passportNumber?.trim();
  if (passportNo) {
    const duplicate = store.workers.find(
      w => w.travel.passportNumber.trim().toLowerCase() === passportNo.toLowerCase()
    );
    if (duplicate) {
      throw new Error(
        `A worker with Passport Number ${passportNo} is already registered (Registration ID: ${duplicate.id}).`
      );
    }
  }

  const year = new Date().getFullYear();
  const id = `NWSA-${year}-${(store.nextWorkerSeq++).toString().padStart(6, '0')}`;

  let age = 30;
  if (formData.personal?.dateOfBirth) {
    const dob = new Date(formData.personal.dateOfBirth);
    if (!Number.isNaN(dob.getTime())) {
      const diff = Date.now() - dob.getTime();
      age = Math.abs(new Date(diff).getUTCFullYear() - 1970);
    }
  }

  const today = new Date().toISOString().split('T')[0];
  const newWorker: WorkerRecord = {
    id,
    ...formData,
    personal: {
      ...(formData.personal || {}),
      age,
      passportPhoto:
        formData.personal?.passportPhoto ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    },
    declarationSigned: true,
    declarationDate: today,
    registrationDate: today,
    status: 'Active',
    hasWelfareIssue: false,
    completionScore: 100,
  };

  store.workers.unshift(newWorker);
  appendAudit(store, 'Self-Service Portal', 'REGISTER_WORKER', `New worker registered successfully with ID ${id}`, id);
  saveStore(store);
  return newWorker;
}

export async function verifyWorker(registrationNumber: string, phoneOrDob: string): Promise<WorkerRecord> {
  const apiResult = await tryApiFetch<WorkerRecord>('/api/workers/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ registrationNumber, phoneOrDob }),
  });
  if (apiResult.handled) return apiResult.data;

  const store = loadStore();
  const worker = store.workers.find(
    w => w.id.toLowerCase() === registrationNumber.trim().toLowerCase()
  );
  if (!worker) {
    throw new Error('Registration number not found in database.');
  }

  const query = phoneOrDob.trim();
  const matchesDob = worker.personal.dateOfBirth === query;
  const matchesPhone =
    worker.contact.primarySaudiMobile.includes(query) ||
    worker.nextOfKin.primaryPhone.includes(query);

  if (!matchesDob && !matchesPhone) {
    throw new Error('Verification failed. Date of birth or phone number does not match records.');
  }

  return worker;
}

export async function createIncident(incidentData: any): Promise<WelfareIncident> {
  const apiResult = await tryApiFetch<WelfareIncident>('/api/incidents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(incidentData),
  });

  const store = loadStore();
  if (apiResult.handled) {
    if (!store.incidents.some(i => i.id === apiResult.data.id)) {
      store.incidents.unshift(apiResult.data);
      saveStore(store);
    }
    return apiResult.data;
  }

  const newIncident: WelfareIncident = {
    id: `INC-${new Date().getFullYear()}-${(store.incidents.length + 1).toString().padStart(3, '0')}`,
    actionTaken: 'Pending initial review',
    followUpNotes: '',
    ...incidentData,
    dateReported: new Date().toISOString().split('T')[0],
    status: 'New',
  };

  store.incidents.unshift(newIncident);
  const worker = store.workers.find(w => w.id === incidentData.workerId);
  if (worker) {
    worker.hasWelfareIssue = true;
    worker.status = 'Flagged';
  }

  appendAudit(
    store,
    'Welfare Officer',
    'CREATE_INCIDENT',
    `Created welfare incident report ${newIncident.id} for worker ${incidentData.workerId}`,
    incidentData.workerId
  );
  saveStore(store);
  return newIncident;
}

export async function adminLogin(email: string, password: string): Promise<AdminUser> {
  const apiResult = await tryApiFetch<AdminUser>('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (apiResult.handled) return apiResult.data;

  const store = loadStore();
  if (email && email.trim().toLowerCase() === 'asbichi' && password === 'Mamawalid12#') {
    const admin: AdminUser = store.admins[0] || {
      id: 'ADM-001',
      name: 'Asbichi',
      email: 'Asbichi',
      role: 'Super Administrator',
      permissions: {
        canViewSensitiveId: true,
        canViewMedical: true,
        canExportExcel: true,
        canManageAdmins: true,
        canEditWorkers: true,
      },
      lastLogin: new Date().toISOString(),
    };
    appendAudit(store, admin.name, 'ADMIN_LOGIN', 'Admin Asbichi logged into portal successfully.');
    saveStore(store);
    return admin;
  }

  throw new Error('Invalid administrator username or password');
}

export async function fetchAdminDashboardData(): Promise<{
  workers: WorkerRecord[];
  incidents: WelfareIncident[];
  stats: any;
  auditLogs: AuditLog[];
}> {
  const [wRes, iRes, sRes, audRes] = await Promise.all([
    tryApiFetch<WorkerRecord[]>('/api/workers'),
    tryApiFetch<WelfareIncident[]>('/api/incidents'),
    tryApiFetch<any>('/api/stats'),
    tryApiFetch<AuditLog[]>('/api/audit-logs'),
  ]);

  const store = loadStore();

  let workers = wRes.handled ? wRes.data : store.workers;
  const workerMap = new Map<string, WorkerRecord>();
  // Include store.workers first or wRes.data first, combining both
  workers.forEach(w => workerMap.set(w.id, w));
  store.workers.forEach(w => {
    if (!workerMap.has(w.id)) {
      workerMap.set(w.id, w);
    }
  });
  workers = Array.from(workerMap.values());

  let incidents = iRes.handled ? iRes.data : store.incidents;
  const incidentMap = new Map<string, WelfareIncident>();
  incidents.forEach(i => incidentMap.set(i.id, i));
  store.incidents.forEach(i => {
    if (!incidentMap.has(i.id)) {
      incidentMap.set(i.id, i);
    }
  });
  incidents = Array.from(incidentMap.values());

  let auditLogs = audRes.handled ? audRes.data : store.auditLogs;

  const statesMap: Record<string, number> = {};
  const regionsMap: Record<string, number> = {};
  workers.forEach(w => {
    const st = w.personal.stateOfOrigin || 'Unknown';
    statesMap[st] = (statesMap[st] || 0) + 1;
    const reg = w.contact.region || 'Riyadh Province';
    regionsMap[reg] = (regionsMap[reg] || 0) + 1;
  });

  return {
    workers,
    incidents,
    stats: {
      totalWorkers: workers.length,
      maleWorkers: workers.filter(w => w.personal.gender === 'Male').length,
      femaleWorkers: workers.filter(w => w.personal.gender === 'Female').length,
      employedWorkers: workers.filter(w => w.employment.employmentStatus === 'Currently Employed').length,
      unemployedWorkers: workers.filter(w => w.employment.employmentStatus === 'Unemployed').length,
      welfareCases: workers.filter(w => w.hasWelfareIssue).length,
      emergencyCasesCount: incidents.filter(i => i.status !== 'Resolved' && i.status !== 'Closed').length,
      statesDistribution: statesMap,
      regionsDistribution: regionsMap,
    },
    auditLogs,
  };
}

export async function deleteWorkerRecord(id: string): Promise<void> {
  const apiResult = await tryApiFetch<{ success: boolean }>(`/api/workers/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  const store = loadStore();
  const index = store.workers.findIndex(w => w.id.toLowerCase() === id.toLowerCase());
  if (index !== -1) {
    store.workers.splice(index, 1);
    saveStore(store);
  }

  if (apiResult.handled) return;

  if (index === -1) {
    throw new Error('Worker not found');
  }
}
