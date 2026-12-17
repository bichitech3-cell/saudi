import { INITIAL_ADMINS, INITIAL_AUDIT_LOGS } from '../data/seedData';
import type { WorkerRecord, WelfareIncident, AdminUser, AuditLog, ReturneeRecord } from '../types';
import { db } from './firebase';
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, query } from 'firebase/firestore';

const STORAGE_KEY = 'nwsa_portal_store_v1';

interface LocalStore {
  workers: WorkerRecord[];
  incidents: WelfareIncident[];
  admins: AdminUser[];
  auditLogs: AuditLog[];
  nextWorkerSeq: number;
  returnees: ReturneeRecord[];
  nextReturneeSeq: number;
}

function getInitialStore(): LocalStore {
  return {
    workers: [],
    incidents: [],
    admins: [...INITIAL_ADMINS],
    auditLogs: [...INITIAL_AUDIT_LOGS],
    nextWorkerSeq: 1,
    returnees: [],
    nextReturneeSeq: 1,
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
      returnees: Array.isArray(parsed.returnees) ? parsed.returnees : initial.returnees,
      nextReturneeSeq: typeof parsed.nextReturneeSeq === 'number' ? parsed.nextReturneeSeq : initial.nextReturneeSeq,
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

// Firestore helpers
async function saveWorkerToFirestore(worker: WorkerRecord): Promise<void> {
  try {
    const ref = doc(db, 'workers', worker.id);
    await setDoc(ref, worker);
  } catch (err) {
    console.error('Failed to save worker to Firestore', err);
  }
}

async function saveIncidentToFirestore(incident: WelfareIncident): Promise<void> {
  try {
    const ref = doc(db, 'incidents', incident.id);
    await setDoc(ref, incident);
  } catch (err) {
    console.error('Failed to save incident to Firestore', err);
  }
}

async function deleteWorkerFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, 'workers', id);
    await deleteDoc(ref);
  } catch (err) {
    console.error('Failed to delete worker from Firestore', err);
  }
}

async function fetchWorkersFromFirestore(): Promise<WorkerRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'workers'));
    const list: WorkerRecord[] = [];
    snap.forEach(d => {
      list.push(d.data() as WorkerRecord);
    });
    return list;
  } catch (err) {
    console.error('Failed to fetch workers from Firestore', err);
    return [];
  }
}

async function fetchIncidentsFromFirestore(): Promise<WelfareIncident[]> {
  try {
    const snap = await getDocs(collection(db, 'incidents'));
    const list: WelfareIncident[] = [];
    snap.forEach(d => {
      list.push(d.data() as WelfareIncident);
    });
    return list;
  } catch (err) {
    console.error('Failed to fetch incidents from Firestore', err);
    return [];
  }
}

async function saveReturneeToFirestore(returnee: ReturneeRecord): Promise<void> {
  try {
    const ref = doc(db, 'returnees', returnee.id);
    await setDoc(ref, returnee);
  } catch (err) {
    console.error('Failed to save returnee to Firestore', err);
  }
}

async function fetchReturneesFromFirestore(): Promise<ReturneeRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'returnees'));
    const list: ReturneeRecord[] = [];
    snap.forEach(d => {
      list.push(d.data() as ReturneeRecord);
    });
    return list;
  } catch (err) {
    console.error('Failed to fetch returnees from Firestore', err);
    return [];
  }
}

async function deleteReturneeFromFirestore(id: string): Promise<void> {
  try {
    const ref = doc(db, 'returnees', id);
    await deleteDoc(ref);
  } catch (err) {
    console.error('Failed to delete returnee from Firestore', err);
  }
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
  const store = loadStore();

  const passportNo = formData.travel?.passportNumber?.trim();
  if (passportNo) {
    // Check duplicates across store
    const duplicate = store.workers.find(
      w => w.travel?.passportNumber?.trim().toLowerCase() === passportNo.toLowerCase()
    );
    if (duplicate) {
      throw new Error(
        `A worker with Passport Number ${passportNo} is already registered (Registration ID: ${duplicate.id}).`
      );
    }
  }

  let firestoreWorkers: WorkerRecord[] = [];
  try {
    firestoreWorkers = await fetchWorkersFromFirestore();
  } catch {}

  const allKnownWorkers = [...firestoreWorkers, ...store.workers];
  const maxSeq = allKnownWorkers.reduce((max, w) => {
    const parts = (w.id || '').split('-');
    const num = parseInt(parts[parts.length - 1] || '0', 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);

  const nextSeq = maxSeq + 1;
  store.nextWorkerSeq = nextSeq + 1;

  const year = new Date().getFullYear();
  const id = `NWSA-${year}-${nextSeq.toString().padStart(6, '0')}`;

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

  // Save to Firestore & Server API in background
  await saveWorkerToFirestore(newWorker);
  tryApiFetch('/api/workers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  }).catch(() => {});

  return newWorker;
}

export async function verifyWorker(registrationNumber: string, phoneOrDob: string): Promise<WorkerRecord> {
  const store = loadStore();
  // Check local store first
  let worker = store.workers.find(
    w => w.id.toLowerCase() === registrationNumber.trim().toLowerCase()
  );

  if (!worker) {
    // Try fetching from Firestore directly
    try {
      const docRef = doc(db, 'workers', registrationNumber.trim().toUpperCase());
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        worker = snap.data() as WorkerRecord;
      }
    } catch {}
  }

  if (!worker) {
    // Try API
    const apiResult = await tryApiFetch<WorkerRecord>('/api/workers/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ registrationNumber, phoneOrDob }),
    });
    if (apiResult.handled) return apiResult.data;
  }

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
  const store = loadStore();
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

  await saveIncidentToFirestore(newIncident);
  tryApiFetch('/api/incidents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(incidentData),
  }).catch(() => {});

  return newIncident;
}

export async function adminLogin(email: string, password: string): Promise<AdminUser> {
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

  const apiResult = await tryApiFetch<AdminUser>('/api/auth/admin-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (apiResult.handled) return apiResult.data;

  throw new Error('Invalid administrator username or password');
}

export async function registerReturnee(formData: any): Promise<ReturneeRecord> {
  const store = loadStore();

  let firestoreReturnees: ReturneeRecord[] = [];
  try {
    firestoreReturnees = await fetchReturneesFromFirestore();
  } catch {}

  const allKnownReturnees = [...firestoreReturnees, ...(store.returnees || [])];
  const maxSeq = allKnownReturnees.reduce((max, r) => {
    const parts = (r.id || '').split('-');
    const num = parseInt(parts[parts.length - 1] || '0', 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);

  const nextSeq = maxSeq + 1;
  store.nextReturneeSeq = nextSeq + 1;

  const year = new Date().getFullYear();
  const id = `NWSA-RET-${year}-${nextSeq.toString().padStart(6, '0')}`;
  const today = new Date().toISOString().split('T')[0];

  const passportNo = (formData.passportNumber || formData.saudiHistory?.passportNumber || '').trim();
  const surname = (formData.surname || formData.personal?.surname || '').trim();
  const firstName = (formData.firstName || formData.personal?.firstName || '').trim();
  const otherNames = (formData.otherNames || formData.personal?.otherNames || '').trim();
  const gender = formData.gender || formData.personal?.gender || 'Male';

  const newReturnee: ReturneeRecord = {
    id,
    registrationDate: today,
    status: 'Registered',
    passportNumber: passportNo,
    personal: {
      surname,
      firstName,
      otherNames,
      gender,
      dateOfBirth: formData.personal?.dateOfBirth || '',
      stateOfOrigin: formData.personal?.stateOfOrigin || '',
      lga: formData.personal?.lga || '',
      town: formData.personal?.town || '',
      phone: formData.personal?.phone?.trim() || '',
      whatsapp: formData.personal?.whatsapp?.trim() || '',
      email: formData.personal?.email?.trim() || '',
      currentResidenceState: formData.personal?.currentResidenceState || '',
      currentAddress: formData.personal?.currentAddress || '',
    },
    saudiHistory: {
      passportNumber: passportNo,
      saudiCity: formData.saudiHistory?.saudiCity || '',
      occupationInSaudi: formData.saudiHistory?.occupationInSaudi || '',
      yearReturned: formData.saudiHistory?.yearReturned || `${year}`,
      durationInSaudi: formData.saudiHistory?.durationInSaudi || '',
      hasPendingClaims: !!formData.saudiHistory?.hasPendingClaims,
      pendingClaimsDescription: formData.saudiHistory?.pendingClaimsDescription || '',
    },
    reintegration: {
      currentEmploymentStatus: formData.reintegration?.currentEmploymentStatus || 'Unemployed',
      skillsOrTrade: formData.reintegration?.skillsOrTrade || '',
      supportNeeded: formData.reintegration?.supportNeeded || 'General Reintegration',
      notes: formData.reintegration?.notes || '',
    },
    nextOfKin: {
      fullName: formData.nextOfKin?.fullName || '',
      relationship: formData.nextOfKin?.relationship || '',
      phone: formData.nextOfKin?.phone || '',
      address: formData.nextOfKin?.address || '',
    },
  };

  if (!store.returnees) store.returnees = [];
  store.returnees.unshift(newReturnee);
  appendAudit(store, 'Citizen Self-Service', 'REGISTER_RETURNEE', `New returnee registered with ID ${id}`, id);
  saveStore(store);

  // Background sync with Firestore and server
  await saveReturneeToFirestore(newReturnee);
  tryApiFetch('/api/returnees', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newReturnee),
  }).catch(() => {});

  return newReturnee;
}

export async function fetchAdminDashboardData(): Promise<{
  workers: WorkerRecord[];
  incidents: WelfareIncident[];
  returnees: ReturneeRecord[];
  stats: any;
  auditLogs: AuditLog[];
}> {
  // Fetch from Firestore, API, and LocalStore and combine
  const [firestoreWorkers, firestoreIncidents, firestoreReturnees, apiWRes, apiIRes, apiRRes, apiAudRes] = await Promise.all([
    fetchWorkersFromFirestore(),
    fetchIncidentsFromFirestore(),
    fetchReturneesFromFirestore(),
    tryApiFetch<WorkerRecord[]>('/api/workers'),
    tryApiFetch<WelfareIncident[]>('/api/incidents'),
    tryApiFetch<ReturneeRecord[]>('/api/returnees'),
    tryApiFetch<AuditLog[]>('/api/audit-logs'),
  ]);

  const store = loadStore();

  const workerMap = new Map<string, WorkerRecord>();
  store.workers.forEach(w => workerMap.set(w.id, w));
  if (apiWRes.handled) {
    apiWRes.data.forEach(w => workerMap.set(w.id, w));
  }
  firestoreWorkers.forEach(w => workerMap.set(w.id, w));
  const workers = Array.from(workerMap.values());

  const incidentMap = new Map<string, WelfareIncident>();
  store.incidents.forEach(i => incidentMap.set(i.id, i));
  if (apiIRes.handled) {
    apiIRes.data.forEach(i => incidentMap.set(i.id, i));
  }
  firestoreIncidents.forEach(i => incidentMap.set(i.id, i));
  const incidents = Array.from(incidentMap.values());

  const returneeMap = new Map<string, ReturneeRecord>();
  (store.returnees || []).forEach(r => returneeMap.set(r.id, r));
  if (apiRRes.handled) {
    apiRRes.data.forEach(r => returneeMap.set(r.id, r));
  }
  firestoreReturnees.forEach(r => returneeMap.set(r.id, r));
  const returnees = Array.from(returneeMap.values());

  const auditLogs = apiAudRes.handled ? apiAudRes.data : store.auditLogs;

  const statesMap: Record<string, number> = {};
  const regionsMap: Record<string, number> = {};
  workers.forEach(w => {
    const st = w.personal?.stateOfOrigin || 'Unknown';
    statesMap[st] = (statesMap[st] || 0) + 1;
    const reg = w.contact?.region || 'Riyadh Province';
    regionsMap[reg] = (regionsMap[reg] || 0) + 1;
  });

  return {
    workers,
    incidents,
    returnees,
    stats: {
      totalWorkers: workers.length,
      maleWorkers: workers.filter(w => w.personal?.gender === 'Male').length,
      femaleWorkers: workers.filter(w => w.personal?.gender === 'Female').length,
      employedWorkers: workers.filter(w => w.employment?.employmentStatus === 'Currently Employed').length,
      unemployedWorkers: workers.filter(w => w.employment?.employmentStatus === 'Unemployed').length,
      welfareCases: workers.filter(w => w.hasWelfareIssue).length,
      emergencyCasesCount: incidents.filter(i => i.status !== 'Resolved' && i.status !== 'Closed').length,
      totalReturnees: returnees.length,
      statesDistribution: statesMap,
      regionsDistribution: regionsMap,
    },
    auditLogs,
  };
}

export async function deleteWorkerRecord(id: string): Promise<void> {
  const store = loadStore();
  const index = store.workers.findIndex(w => w.id.toLowerCase() === id.toLowerCase());
  if (index !== -1) {
    store.workers.splice(index, 1);
    saveStore(store);
  }

  await deleteWorkerFromFirestore(id);
  tryApiFetch(`/api/workers/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }).catch(() => {});
}

export async function updateWorkerRecord(id: string, updatedWorker: WorkerRecord): Promise<WorkerRecord> {
  const store = loadStore();
  const index = store.workers.findIndex(w => w.id.toLowerCase() === id.toLowerCase());
  const finalWorker: WorkerRecord = {
    ...updatedWorker,
    id, // preserve ID
  };

  if (index !== -1) {
    store.workers[index] = finalWorker;
  } else {
    store.workers.unshift(finalWorker);
  }

  appendAudit(store, 'Portal Officer / Worker', 'UPDATE_WORKER', `Updated record for worker ${id}`, id);
  saveStore(store);

  // Save to Firestore & backend server
  await saveWorkerToFirestore(finalWorker);
  tryApiFetch(`/api/workers/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(finalWorker),
  }).catch(() => {});

  return finalWorker;
}

export async function deleteReturneeRecord(id: string): Promise<void> {
  const store = loadStore();
  if (store.returnees) {
    const index = store.returnees.findIndex(r => r.id.toLowerCase() === id.toLowerCase());
    if (index !== -1) {
      store.returnees.splice(index, 1);
      saveStore(store);
    }
  }

  await deleteReturneeFromFirestore(id);
  tryApiFetch(`/api/returnees/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  }).catch(() => {});
}

export async function updateReturneeRecord(id: string, updated: ReturneeRecord): Promise<ReturneeRecord> {
  const store = loadStore();
  if (!store.returnees) store.returnees = [];
  const index = store.returnees.findIndex(r => r.id.toLowerCase() === id.toLowerCase());
  const finalRecord: ReturneeRecord = { ...updated, id };

  if (index !== -1) {
    store.returnees[index] = finalRecord;
  } else {
    store.returnees.unshift(finalRecord);
  }

  appendAudit(store, 'Portal Officer / Admin', 'UPDATE_RETURNEE', `Updated returnee record ${id}`, id);
  saveStore(store);

  await saveReturneeToFirestore(finalRecord);
  tryApiFetch(`/api/returnees/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(finalRecord),
  }).catch(() => {});

  return finalRecord;
}
