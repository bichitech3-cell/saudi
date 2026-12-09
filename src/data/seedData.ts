import type { WorkerRecord, WelfareIncident, AdminUser, AuditLog } from '../types.ts';

export const INITIAL_WORKERS: WorkerRecord[] = [];

export const INITIAL_INCIDENTS: WelfareIncident[] = [];

export const INITIAL_ADMINS: AdminUser[] = [
  {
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
    lastLogin: '2026-12-06 00:00:00',
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'AUD-101',
    timestamp: '2026-12-06 00:00:00',
    adminName: 'Asbichi',
    action: 'LOGIN',
    details: 'Administrator signed into portal successfully.',
    ipAddress: '196.45.12.89',
  }
];
