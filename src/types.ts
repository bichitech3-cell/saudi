export type Gender = 'Male' | 'Female' | 'Other' | 'Prefer not to say';

export type MaritalStatus = 'Single' | 'Married' | 'Divorced' | 'Widowed';

export type EmploymentStatus = 'Currently Employed' | 'Self-employed' | 'Unemployed' | 'On leave' | 'Other';

export interface PersonalInfo {
  surname: string;
  firstName: string;
  otherNames: string;
  gender: Gender;
  dateOfBirth: string;
  age: number;
  maritalStatus: MaritalStatus;
  nationality: string;
  stateOfOrigin: string;
  lga: string;
  townOfOrigin: string;
  passportPhoto: string;
  preferredLanguage: string;
  disabilityAssistance?: string;
  otherIdInfo?: string;
}

export interface TravelInfo {
  passportNumber: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  passportIssuingAuthority: string;
  dateOfArrival: string;
  nigerianDepartureAirport: string;
}

export interface ContactInfo {
  primarySaudiMobile: string;
  altSaudiMobile?: string;
  whatsappNumber: string;
  email: string;
  preferredCommMethod: 'WhatsApp' | 'Phone Call' | 'SMS' | 'Email';
  saudiAddress: string;
  city: string;
  region: string;
  district: string;
  landmark: string;
  googleMapsLink?: string;
  altAddress?: string;
}

export interface EmploymentInfo {
  occupation: string;
  employerName: string;
  employerPhone: string;
  employerAddress: string;
  workplaceLocation: string;
  recruitmentAgency?: string;
  agencyContact?: string;
  employmentDate: string;
  employmentStatus: EmploymentStatus;
  contractStatus: string;
  trustedColleagueName?: string;
  trustedColleaguePhone?: string;
}

export interface NextOfKin {
  fullName: string;
  relationship: string;
  gender: Gender;
  primaryPhone: string;
  altPhone?: string;
  whatsappNumber: string;
  email?: string;
  stateOfResidence: string;
  lga: string;
  town: string;
  residentialAddress: string;
  landmark: string;
  occupation?: string;
  altContactName?: string;
  altContactRelationship?: string;
  altContactPhone?: string;
  altContactWhatsapp?: string;
}

export interface FamilyInfo {
  fatherName: string;
  fatherPhone?: string;
  motherName: string;
  motherPhone?: string;
  spouseName?: string;
  spousePhone?: string;
  numberOfChildren?: number;
  additionalFamilyContacts?: string;
  familyHomeAddress: string;
  trustedRepresentativeName: string;
  trustedRepresentativePhone: string;
}

export interface EmergencyInfo {
  medicalConditions?: string;
  medications?: string;
  allergies?: string;
  preferredHospital?: string;
  saudiEmergencyContactName: string;
  saudiEmergencyRelationship: string;
  saudiEmergencyPhone: string;
  specialWelfareConcerns?: string;
  employmentOrAccommodationDifficulties?: string;
  additionalEmergencyNotes?: string;
}

export interface WorkerRecord {
  id: string; // e.g. NWSA-2026-000001
  personal: PersonalInfo;
  travel: TravelInfo;
  contact: ContactInfo;
  employment: EmploymentInfo;
  nextOfKin: NextOfKin;
  family: FamilyInfo;
  emergency: EmergencyInfo;
  declarationSigned: boolean;
  declarationDate: string;
  registrationDate: string;
  status: 'Active' | 'Under Review' | 'Flagged' | 'Inactive';
  hasWelfareIssue: boolean;
  completionScore: number; // percentage 0-100
}

export type IncidentCategory =
  | 'Missing Person'
  | 'Death'
  | 'Hospitalisation'
  | 'Accident'
  | 'Arrest or Detention'
  | 'Workplace Abuse'
  | 'Unpaid Salary'
  | 'Abandoned Worker'
  | 'Repatriation'
  | 'Other Welfare Issues';

export type IncidentStatus =
  | 'New'
  | 'Under Investigation'
  | 'Family Contacted'
  | 'Assistance Provided'
  | 'Resolved'
  | 'Closed';

export interface WelfareIncident {
  id: string;
  workerId: string;
  workerName: string;
  category: IncidentCategory;
  dateReported: string;
  location: string;
  description: string;
  reportingPersonName: string;
  reportingPersonContact: string;
  nextOfKinContact: string;
  actionTaken: string;
  followUpNotes: string;
  status: IncidentStatus;
}

export type AdminRole = 'Super Administrator' | 'Registration Officer' | 'Welfare Officer' | 'Data Entry Officer' | 'Read-Only Officer';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: {
    canViewSensitiveId: boolean;
    canViewMedical: boolean;
    canExportExcel: boolean;
    canManageAdmins: boolean;
    canEditWorkers: boolean;
  };
  lastLogin: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  adminName: string;
  action: string;
  targetRecordId?: string;
  details: string;
  ipAddress: string;
}

export interface ReturneeRecord {
  id: string; // e.g. NWSA-RET-2026-000001
  registrationDate: string;
  passportNumber?: string;
  personal: {
    surname: string;
    firstName: string;
    otherNames?: string;
    gender: 'Male' | 'Female';
    dateOfBirth?: string;
    stateOfOrigin?: string;
    lga?: string;
    town?: string;
    phone?: string;
    whatsapp?: string;
    email?: string;
    currentResidenceState?: string;
    currentAddress?: string;
  };
  saudiHistory?: {
    passportNumber?: string;
    saudiCity?: string;
    occupationInSaudi?: string;
    yearReturned?: string;
    durationInSaudi?: string;
    hasPendingClaims?: boolean;
    pendingClaimsDescription?: string;
  };
  reintegration?: {
    currentEmploymentStatus?: 'Unemployed' | 'Employed' | 'Self-employed / Business' | 'Seeking Training';
    skillsOrTrade?: string;
    supportNeeded?: string;
    notes?: string;
  };
  nextOfKin?: {
    fullName?: string;
    relationship?: string;
    phone?: string;
    address?: string;
  };
  status: 'Registered' | 'Contacted' | 'Assistance Provided';
}

