import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { INITIAL_WORKERS, INITIAL_INCIDENTS, INITIAL_ADMINS, INITIAL_AUDIT_LOGS } from './src/data/seedData.ts';
import type { WorkerRecord, WelfareIncident, AdminUser, AuditLog } from './src/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // In-memory data store initialized with seed data
  let workers: WorkerRecord[] = [...INITIAL_WORKERS];
  let incidents: WelfareIncident[] = [...INITIAL_INCIDENTS];
  let admins: AdminUser[] = [...INITIAL_ADMINS];
  let auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  let nextWorkerSeq = workers.reduce((max, w) => {
    const num = parseInt(w.id.split('-').pop() || '0', 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0) + 1;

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
      const passportNo = data.travel?.passportNumber?.trim();
      if (passportNo) {
        const duplicate = workers.find(w => w.travel.passportNumber.trim().toLowerCase() === passportNo.toLowerCase());
        if (duplicate) {
          return res.status(409).json({
            error: `A worker with Passport Number ${passportNo} is already registered (Registration ID: ${duplicate.id}).`
          });
        }
      }

      const year = new Date().getFullYear();
      const id = `NWSA-${year}-${(nextWorkerSeq++).toString().padStart(6, '0')}`;
      
      // Calculate age if DOB provided
      let age = 30;
      if (data.personal?.dateOfBirth) {
        const dob = new Date(data.personal.dateOfBirth);
        if (!Number.isNaN(dob.getTime())) {
          const diff = Date.now() - dob.getTime();
          age = Math.abs(new Date(diff).getUTCFullYear() - 1970);
        }
      }

      const newWorker: WorkerRecord = {
        id,
        ...data,
        personal: {
          ...(data.personal || {}),
          age,
          passportPhoto: data.personal?.passportPhoto || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        },
        declarationSigned: true,
        declarationDate: new Date().toISOString().split('T')[0],
        registrationDate: new Date().toISOString().split('T')[0],
        status: 'Active',
        hasWelfareIssue: false,
        completionScore: 100,
      };

      workers.unshift(newWorker);
      logAudit('Self-Service Portal', 'REGISTER_WORKER', `New worker registered successfully with ID ${id}`, id);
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

    workers[index] = {
      ...workers[index],
      ...req.body,
      id: workers[index].id, // preserve ID
    };

    logAudit('Admin Officer', 'UPDATE_WORKER', `Updated record for worker ${id}`, id);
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
    res.status(201).json(newIncident);
  });

  // 8. Update Incident Status
  app.put('/api/incidents/:id', (req, res) => {
    const { id } = req.params;
    const incident = incidents.find(i => i.id === id);
    if (!incident) return res.status(404).json({ error: 'Incident not found' });

    Object.assign(incident, req.body);
    logAudit('Welfare Officer', 'UPDATE_INCIDENT', `Updated incident ${id} status to ${incident.status}`, incident.workerId);
    res.json(incident);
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
