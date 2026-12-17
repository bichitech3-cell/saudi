import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_WORKERS, INITIAL_INCIDENTS, INITIAL_ADMINS, INITIAL_AUDIT_LOGS } from './src/data/seedData.ts';
import type { WorkerRecord, WelfareIncident, AdminUser, AuditLog, ReturneeRecord } from './src/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const DB_FILE = path.resolve(__dirname, 'workers_db.json');

  const loadPersistentDb = () => {
    try {
      if (fs.existsSync(DB_FILE)) {
        const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
        const aiSeedIds = ['NWSA-2026-000001', 'NWSA-2026-000002', 'NWSA-2026-000003', 'NWSA-2026-000004'];
        let w = Array.isArray(data.workers) ? data.workers : [...INITIAL_WORKERS];
        w = w.filter((item: any) => !aiSeedIds.includes(item.id));
        const i = Array.isArray(data.incidents) ? data.incidents : [...INITIAL_INCIDENTS];
        const ad = Array.isArray(data.admins) ? data.admins : [...INITIAL_ADMINS];
        const al = Array.isArray(data.auditLogs) ? data.auditLogs : [...INITIAL_AUDIT_LOGS];
        const ret: ReturneeRecord[] = Array.isArray(data.returnees) ? data.returnees : [];
        const maxSeq = w.reduce((max: number, item: any) => {
          const num = parseInt((item.id || '').split('-').pop() || '0', 10);
          return Number.isNaN(num) ? max : Math.max(max, num);
        }, 0);
        const seq = typeof data.nextWorkerSeq === 'number' ? Math.max(data.nextWorkerSeq, maxSeq + 1) : maxSeq + 1;

        const maxRetSeq = ret.reduce((max: number, item: any) => {
          const num = parseInt((item.id || '').split('-').pop() || '0', 10);
          return Number.isNaN(num) ? max : Math.max(max, num);
        }, 0);
        const retSeq = typeof data.nextReturneeSeq === 'number' ? Math.max(data.nextReturneeSeq, maxRetSeq + 1) : maxRetSeq + 1;

        return { workers: w, incidents: i, admins: ad, auditLogs: al, nextWorkerSeq: seq, returnees: ret, nextReturneeSeq: retSeq };
      }
    } catch (err) {
      console.error('Error loading workers_db.json', err);
    }
    const maxSeq = INITIAL_WORKERS.reduce((max, w) => {
      const num = parseInt(w.id.split('-').pop() || '0', 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 0) + 1;
    return {
      workers: [...INITIAL_WORKERS],
      incidents: [...INITIAL_INCIDENTS],
      admins: [...INITIAL_ADMINS],
      auditLogs: [...INITIAL_AUDIT_LOGS],
      nextWorkerSeq: maxSeq,
      returnees: [],
      nextReturneeSeq: 1,
    };
  };

  const db = loadPersistentDb();
  let workers: WorkerRecord[] = db.workers;
  let incidents: WelfareIncident[] = db.incidents;
  let admins: AdminUser[] = db.admins;
  let auditLogs: AuditLog[] = db.auditLogs;
  let nextWorkerSeq = db.nextWorkerSeq;
  let returnees: ReturneeRecord[] = db.returnees;
  let nextReturneeSeq = db.nextReturneeSeq;

  const savePersistentDb = () => {
    try {
      fs.writeFileSync(
        DB_FILE,
        JSON.stringify({ workers, incidents, admins, auditLogs, nextWorkerSeq, returnees, nextReturneeSeq }, null, 2),
        'utf-8'
      );
    } catch (err) {
      console.error('Error saving workers_db.json', err);
    }
  };

  // Helper to add audit log
  const logAudit = (adminName: string, action: string, details: string, targetId?: string, ip = '127.0.0.1') => {
    const newLog: AuditLog = {
      id: `AUD-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      adminName,
      action,
      details,
      targetRecordId: targetId,
      ipAddress: ip,
    };
    auditLogs.unshift(newLog);
  };

  const normalizePassport = (val?: string) => (val || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const normalizeText = (val?: string) => (val || '').trim().toLowerCase().replace(/\s+/g, ' ');

  const findDuplicateWorker = (data: any, excludeId?: string) => {
    const exLower = excludeId?.trim().toLowerCase();
    const candidates = exLower ? workers.filter(w => w.id.toLowerCase() !== exLower) : workers;

    const passNorm = normalizePassport(data.travel?.passportNumber);
    if (passNorm) {
      const dupPass = candidates.find(w => normalizePassport(w.travel?.passportNumber) === passNorm);
      if (dupPass) {
        const name = `${dupPass.personal?.surname || ''} ${dupPass.personal?.firstName || ''}`.trim();
        const displayPass = data.travel?.passportNumber?.trim().toUpperCase() || passNorm;
        return `Double entry not allowed: A worker with Passport Number "${displayPass}" is already registered (Registration ID: ${dupPass.id}${name ? ` - ${name}` : ''}).`;
      }
    }

    const s = normalizeText(data.personal?.surname);
    const f = normalizeText(data.personal?.firstName);
    const dob = (data.personal?.dateOfBirth || '').trim();
    if (s && f && dob) {
      const dupId = candidates.find(w => {
        if ((w.personal?.dateOfBirth || '').trim() !== dob) return false;
        const wSur = normalizeText(w.personal?.surname);
        const wFirst = normalizeText(w.personal?.firstName);
        return (wSur === s && wFirst === f) || (wSur === f && wFirst === s);
      });
      if (dupId) {
        const existingPass = dupId.travel?.passportNumber || '';
        return `Double entry not allowed: "${data.personal?.surname?.trim()} ${data.personal?.firstName?.trim()}" with Date of Birth "${dob}" is already registered (Registration ID: ${dupId.id}${existingPass ? `, Passport: ${existingPass}` : ''}).`;
      }
    }
    return null;
  };

  const findDuplicateReturnee = (data: any, excludeId?: string) => {
    const exLower = excludeId?.trim().toLowerCase();
    const candidates = exLower ? returnees.filter(r => r.id.toLowerCase() !== exLower) : returnees;

    const rawPass = data.passportNumber || data.saudiHistory?.passportNumber || '';
    const passNorm = normalizePassport(rawPass);
    if (passNorm) {
      const dupPass = candidates.find(r => {
        const rPass = normalizePassport(r.passportNumber || r.saudiHistory?.passportNumber);
        return rPass && rPass === passNorm;
      });
      if (dupPass) {
        const existingName = `${dupPass.personal?.surname || ''} ${dupPass.personal?.firstName || ''}`.trim();
        const displayPass = rawPass.trim().toUpperCase() || passNorm;
        return `Double entry not allowed: A returned citizen with Passport Number "${displayPass}" is already registered (Registration ID: ${dupPass.id}${existingName ? ` - ${existingName}` : ''}).`;
      }
    }

    const s = normalizeText(data.surname || data.personal?.surname);
    const f = normalizeText(data.firstName || data.personal?.firstName);
    const o = normalizeText(data.otherNames || data.personal?.otherNames);
    const gender = normalizeText(data.gender || data.personal?.gender || 'Male');

    if (s && f) {
      const inputNormal = [s, f, o].filter(Boolean).join(' ');
      const inputSwapped = [f, s, o].filter(Boolean).join(' ');
      const dupName = candidates.find(r => {
        const rSur = normalizeText(r.personal?.surname);
        const rFirst = normalizeText(r.personal?.firstName);
        const rOther = normalizeText(r.personal?.otherNames);
        const rFull = [rSur, rFirst, rOther].filter(Boolean).join(' ');
        const rGender = normalizeText(r.personal?.gender);
        return rGender === gender && (rFull === inputNormal || rFull === inputSwapped);
      });
      if (dupName) {
        const existingPass = dupName.passportNumber || dupName.saudiHistory?.passportNumber || '';
        const dispSur = (data.surname || data.personal?.surname || '').trim();
        const dispFirst = (data.firstName || data.personal?.firstName || '').trim();
        return `Double entry not allowed: "${dispSur} ${dispFirst}" (${data.gender || data.personal?.gender || 'Male'}) is already registered in the system (Registration ID: ${dupName.id}${existingPass ? `, Passport: ${existingPass}` : ''}).`;
      }
    }
    return null;
  };

  // API Routes
  
  // 1. Get all workers or search/filter
  app.get('/api/workers', (req, res) => {
    const { search, state, region, gender, employmentStatus, welfareOnly } = req.query;
    let result = [...workers];

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      result = result.filter(w => 
        w.id.toLowerCase().includes(q) ||
        w.personal.surname.toLowerCase().includes(q) ||
        w.personal.firstName.toLowerCase().includes(q) ||
        w.contact.primarySaudiMobile.toLowerCase().includes(q) ||
        w.contact.whatsappNumber.toLowerCase().includes(q) ||
        w.travel.passportNumber.toLowerCase().includes(q) ||
        w.personal.stateOfOrigin.toLowerCase().includes(q) ||
        w.contact.city.toLowerCase().includes(q)
      );
    }

    if (state && typeof state === 'string') {
      result = result.filter(w => w.personal.stateOfOrigin.toLowerCase() === state.toLowerCase());
    }

    if (region && typeof region === 'string') {
      result = result.filter(w => w.contact.region.toLowerCase() === region.toLowerCase());
    }

    if (gender && typeof gender === 'string') {
      result = result.filter(w => w.personal.gender.toLowerCase() === gender.toLowerCase());
    }

    if (employmentStatus && typeof employmentStatus === 'string') {
      result = result.filter(w => w.employment.employmentStatus.toLowerCase() === employmentStatus.toLowerCase());
    }

    if (welfareOnly === 'true') {
      result = result.filter(w => w.hasWelfareIssue);
    }

    res.json(result);
  });

  // 2. Get single worker by ID
  app.get('/api/workers/:id', (req, res) => {
    const worker = workers.find(w => w.id.toLowerCase() === req.params.id.toLowerCase());
    if (!worker) {
      return res.status(404).json({ error: 'Worker record not found' });
    }
    res.json(worker);
  });

  // 3. Register new worker
  app.post('/api/workers', (req, res) => {
    try {
      const data = req.body || {};
      const year = new Date().getFullYear();
      const id = data.id || `NWSA-${year}-${(nextWorkerSeq++).toString().padStart(6, '0')}`;

      if (data.id) {
        const seqPart = parseInt(String(data.id).split('-').pop() || '0', 10);
        if (!Number.isNaN(seqPart) && seqPart >= nextWorkerSeq) {
          nextWorkerSeq = seqPart + 1;
        }
      }

      const dupErr = findDuplicateWorker(data, id);
      if (dupErr) {
        return res.status(409).json({ error: dupErr });
      }
      
      // Calculate age if DOB provided
      let age = 30;
      if (data.personal?.dateOfBirth) {
        const dob = new Date(data.personal.dateOfBirth);
        if (!Number.isNaN(dob.getTime())) {
          const diff = Date.now() - dob.getTime();
          age = Math.abs(new Date(diff).getUTCFullYear() - 1970);
        }
      }

      const normalizedPassport = (data.travel?.passportNumber || '').trim().toUpperCase();
      const newWorker: WorkerRecord = {
        ...data,
        id,
        personal: {
          ...(data.personal || {}),
          age,
          passportPhoto: data.personal?.passportPhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        },
        travel: {
          ...(data.travel || {}),
          passportNumber: normalizedPassport,
        },
        declarationSigned: true,
        declarationDate: data.declarationDate || new Date().toISOString().split('T')[0],
        registrationDate: data.registrationDate || new Date().toISOString().split('T')[0],
        status: data.status || 'Active',
        hasWelfareIssue: Boolean(data.hasWelfareIssue),
        completionScore: data.completionScore || 100,
      };

      const existingIdx = workers.findIndex(w => w.id.toLowerCase() === id.toLowerCase());
      if (existingIdx !== -1) {
        workers[existingIdx] = newWorker;
      } else {
        workers.unshift(newWorker);
      }
      logAudit('Self-Service Portal', 'REGISTER_WORKER', `New worker registered successfully with ID ${id}`, id);
      savePersistentDb();
      res.status(201).json(newWorker);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to register worker' });
    }
  });

  // 4. Update worker
  app.put('/api/workers/:id', (req, res) => {
    const { id } = req.params;
    const index = workers.findIndex(w => w.id.toLowerCase() === id.toLowerCase());
    if (index === -1) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    const merged = {
      ...workers[index],
      ...req.body,
      id: workers[index].id, // preserve ID
    };

    const dupErr = findDuplicateWorker(merged, workers[index].id);
    if (dupErr) {
      return res.status(409).json({ error: dupErr });
    }

    workers[index] = merged;

    logAudit('Admin Officer', 'UPDATE_WORKER', `Updated record for worker ${id}`, id);
    savePersistentDb();
    res.json(workers[index]);
  });

  // Delete worker record
  app.delete('/api/workers/:id', (req, res) => {
    const { id } = req.params;
    const index = workers.findIndex(w => w.id.toLowerCase() === id.toLowerCase());
    if (index === -1) {
      return res.status(404).json({ error: 'Worker not found' });
    }
    const removed = workers.splice(index, 1)[0];
    logAudit('Admin Officer', 'DELETE_WORKER', `Deleted worker record ${id}`, id);
    savePersistentDb();
    res.json({ success: true, removed });
  });

  // 5. Worker Self-Service Login / Verification
  app.post('/api/workers/verify', (req, res) => {
    const { registrationNumber, phoneOrDob } = req.body;
    if (!registrationNumber || !phoneOrDob) {
      return res.status(400).json({ error: 'Registration number and phone/DOB are required' });
    }

    const worker = workers.find(w => w.id.toLowerCase() === registrationNumber.trim().toLowerCase());
    if (!worker) {
      return res.status(404).json({ error: 'Registration number not found in database.' });
    }

    const matchesDob = worker.personal.dateOfBirth === phoneOrDob.trim();
    const matchesPhone = worker.contact.primarySaudiMobile.includes(phoneOrDob.trim()) || worker.nextOfKin.primaryPhone.includes(phoneOrDob.trim());

    if (matchesDob || matchesPhone) {
      res.json(worker);
    } else {
      res.status(401).json({ error: 'Verification failed. Date of birth or phone number does not match records.' });
    }
  });

  // 6. Get Welfare Incidents
  app.get('/api/incidents', (req, res) => {
    res.json(incidents);
  });

  // 7. Create Welfare Incident
  app.post('/api/incidents', (req, res) => {
    const data = req.body;
    const newIncident: WelfareIncident = {
      id: `INC-${new Date().getFullYear()}-${(incidents.length + 1).toString().padStart(3, '0')}`,
      actionTaken: 'Pending initial review',
      followUpNotes: '',
      ...data,
      dateReported: new Date().toISOString().split('T')[0],
      status: 'New',
    };
    incidents.unshift(newIncident);

    // Also flag worker if applicable
    const worker = workers.find(w => w.id === data.workerId);
    if (worker) {
      worker.hasWelfareIssue = true;
      worker.status = 'Flagged';
    }

    logAudit('Welfare Officer', 'CREATE_INCIDENT', `Created welfare incident report ${newIncident.id} for worker ${data.workerId}`, data.workerId);
    savePersistentDb();
    res.status(201).json(newIncident);
  });

  // 8. Update Incident Status
  app.put('/api/incidents/:id', (req, res) => {
    const { id } = req.params;
    const incident = incidents.find(i => i.id === id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    Object.assign(incident, req.body);
    logAudit('Welfare Officer', 'UPDATE_INCIDENT', `Updated incident ${id} status to ${incident.status}`, incident.workerId);
    savePersistentDb();
    res.json(incident);
  });

  // 8.5 Returnees Endpoints
  app.get('/api/returnees', (req, res) => {
    const { search, state, status } = req.query;
    let result = [...returnees];
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      result = result.filter(r =>
        r.id.toLowerCase().includes(q) ||
        r.personal.surname.toLowerCase().includes(q) ||
        r.personal.firstName.toLowerCase().includes(q) ||
        (r.personal.otherNames && r.personal.otherNames.toLowerCase().includes(q)) ||
        (r.passportNumber && r.passportNumber.toLowerCase().includes(q)) ||
        (r.saudiHistory?.passportNumber && r.saudiHistory.passportNumber.toLowerCase().includes(q)) ||
        (r.personal.phone && r.personal.phone.toLowerCase().includes(q)) ||
        (r.personal.stateOfOrigin && r.personal.stateOfOrigin.toLowerCase().includes(q))
      );
    }
    if (state && typeof state === 'string') {
      result = result.filter(r =>
        (r.personal?.currentResidenceState && r.personal.currentResidenceState.toLowerCase() === state.toLowerCase()) ||
        (r.personal?.stateOfOrigin && r.personal.stateOfOrigin.toLowerCase() === state.toLowerCase())
      );
    }
    if (status && typeof status === 'string') {
      result = result.filter(r => r.status.toLowerCase() === status.toLowerCase());
    }
    res.json(result);
  });

  app.get('/api/returnees/:id', (req, res) => {
    const ret = returnees.find(r => r.id.toLowerCase() === req.params.id.toLowerCase());
    if (!ret) return res.status(404).json({ error: 'Returnee record not found' });
    res.json(ret);
  });

  app.post('/api/returnees', (req, res) => {
    try {
      const data = req.body || {};
      const year = new Date().getFullYear();
      const id = data.id || `NWSA-RET-${year}-${(nextReturneeSeq++).toString().padStart(6, '0')}`;

      if (data.id) {
        const seqPart = parseInt(String(data.id).split('-').pop() || '0', 10);
        if (!Number.isNaN(seqPart) && seqPart >= nextReturneeSeq) {
          nextReturneeSeq = seqPart + 1;
        }
      }

      const dupErr = findDuplicateReturnee(data, id);
      if (dupErr) {
        return res.status(409).json({ error: dupErr });
      }
      
      const newRet: ReturneeRecord = {
        ...data,
        id,
        registrationDate: data.registrationDate || new Date().toISOString().split('T')[0],
        status: data.status || 'Registered',
      };

      const existingIdx = returnees.findIndex(r => r.id.toLowerCase() === id.toLowerCase());
      if (existingIdx !== -1) {
        returnees[existingIdx] = newRet;
      } else {
        returnees.unshift(newRet);
      }

      logAudit('Citizen Self-Service', 'REGISTER_RETURNEE', `New returnee registered with ID ${id}`, id);
      savePersistentDb();
      res.status(201).json(newRet);
    } catch (err: any) {
      res.status(400).json({ error: err.message || 'Failed to register returnee' });
    }
  });

  app.put('/api/returnees/:id', (req, res) => {
    const { id } = req.params;
    const index = returnees.findIndex(r => r.id.toLowerCase() === id.toLowerCase());
    if (index === -1) return res.status(404).json({ error: 'Returnee record not found' });

    const merged = {
      ...returnees[index],
      ...req.body,
      id: returnees[index].id,
    };

    const dupErr = findDuplicateReturnee(merged, returnees[index].id);
    if (dupErr) {
      return res.status(409).json({ error: dupErr });
    }

    returnees[index] = merged;
    logAudit('Admin Officer', 'UPDATE_RETURNEE', `Updated returnee record ${id}`, id);
    savePersistentDb();
    res.json(returnees[index]);
  });

  app.delete('/api/returnees/:id', (req, res) => {
    const { id } = req.params;
    const index = returnees.findIndex(r => r.id.toLowerCase() === id.toLowerCase());
    if (index === -1) return res.status(404).json({ error: 'Returnee record not found' });
    const removed = returnees.splice(index, 1)[0];
    logAudit('Admin Officer', 'DELETE_RETURNEE', `Deleted returnee record ${id}`, id);
    savePersistentDb();
    res.json({ success: true, removed });
  });

  // 9. Dashboard Statistics
  app.get('/api/stats', (req, res) => {
    const totalWorkers = workers.length;
    const maleWorkers = workers.filter(w => w.personal.gender === 'Male').length;
    const femaleWorkers = workers.filter(w => w.personal.gender === 'Female').length;
    const employedWorkers = workers.filter(w => w.employment.employmentStatus === 'Currently Employed').length;
    const unemployedWorkers = workers.filter(w => w.employment.employmentStatus === 'Unemployed').length;
    const welfareCases = workers.filter(w => w.hasWelfareIssue).length;
    const emergencyCasesCount = incidents.filter(i => i.status !== 'Resolved' && i.status !== 'Closed').length;
    const totalReturnees = returnees.length;

    // State distribution
    const statesMap: Record<string, number> = {};
    workers.forEach(w => {
      const st = w.personal.stateOfOrigin || 'Unknown';
      statesMap[st] = (statesMap[st] || 0) + 1;
    });

    // Saudi Region distribution
    const regionsMap: Record<string, number> = {};
    workers.forEach(w => {
      const reg = w.contact.region || 'Riyadh Province';
      regionsMap[reg] = (regionsMap[reg] || 0) + 1;
    });

    res.json({
      totalWorkers,
      maleWorkers,
      femaleWorkers,
      employedWorkers,
      unemployedWorkers,
      welfareCases,
      emergencyCasesCount,
      totalReturnees,
      statesDistribution: statesMap,
      regionsDistribution: regionsMap,
    });
  });

  // 10. Admin list & Audit logs
  app.get('/api/admins', (req, res) => res.json(admins));
  app.get('/api/audit-logs', (req, res) => res.json(auditLogs));

  // 11. Admin login
  app.post('/api/auth/admin-login', (req, res) => {
    const { email, password } = req.body;
    if (email && email.trim().toLowerCase() === 'asbichi' && password === 'Mamawalid12#') {
      const admin = admins[0] || {
        id: 'ADM-001',
        name: 'Asbichi',
        email: 'Asbichi',
        role: 'Super Administrator',
        permissions: { canViewSensitiveId: true, canViewMedical: true, canExportExcel: true, canManageAdmins: true, canEditWorkers: true },
        lastLogin: new Date().toISOString()
      };
      logAudit(admin.name, 'ADMIN_LOGIN', `Admin Asbichi logged into portal successfully.`);
      return res.json(admin);
    }
    return res.status(401).json({ error: 'Invalid administrator username or password' });
  });

  // Return JSON 404 for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  const distPath = path.resolve(__dirname, 'dist');
  const distIndexPath = path.resolve(distPath, 'index.html');

  if ((process.env.NODE_ENV === 'production' || process.env.npm_lifecycle_event === 'start') && fs.existsSync(distIndexPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(distIndexPath);
    });
  } else {
    // Setup Vite middleware for development
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
