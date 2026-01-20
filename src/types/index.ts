// User Roles for Hospital Management System
export type UserRole = 'admin' | 'doctor' | 'nurse' | 'receptionist' | 'lab_technician' | 'pharmacist';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  department?: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Patient {
  id: string;
  mrn: string; // Medical Record Number
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodType?: string;
  phone: string;
  email?: string;
  address: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  insuranceInfo?: {
    provider: string;
    policyNumber: string;
  };
  allergies: string[];
  medicalHistory: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  duration: number; // in minutes
  type: 'consultation' | 'follow-up' | 'emergency' | 'routine';
  status: 'scheduled' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  reason: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Vitals {
  id: string;
  patientId: string;
  recordedBy: string; // nurse ID
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  heartRate: number;
  temperature: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  weight?: number;
  height?: number;
  notes?: string;
  recordedAt: string;
}

export interface Diagnosis {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId: string;
  icdCode: string;
  description: string;
  symptoms: string[];
  notes: string;
  prescriptions: Prescription[];
  labRequests: string[]; // lab request IDs
  createdAt: string;
}

export interface Prescription {
  id: string;
  diagnosisId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  quantity: number;
  dispensed: boolean;
  dispensedAt?: string;
  dispensedBy?: string;
}

export interface LabRequest {
  id: string;
  patientId: string;
  requestedBy: string; // doctor ID
  testType: string;
  priority: 'routine' | 'urgent' | 'stat';
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  notes?: string;
  result?: LabResult;
  requestedAt: string;
  completedAt?: string;
}

export interface LabResult {
  id: string;
  labRequestId: string;
  performedBy: string; // lab technician ID
  findings: string;
  values: Record<string, string>;
  normalRanges: Record<string, string>;
  interpretation: string;
  attachments?: string[];
  completedAt: string;
}

export interface Medication {
  id: string;
  name: string;
  genericName: string;
  category: string;
  dosageForm: string;
  strength: string;
  manufacturer: string;
  stockQuantity: number;
  reorderLevel: number;
  unitPrice: number;
  expiryDate: string;
  batchNumber: string;
  location: string;
  isActive: boolean;
}

export interface Bill {
  id: string;
  patientId: string;
  appointmentId?: string;
  items: BillItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: 'pending' | 'partial' | 'paid' | 'cancelled';
  paymentMethod?: string;
  paidAmount: number;
  createdBy: string;
  createdAt: string;
  paidAt?: string;
}

export interface BillItem {
  id: string;
  description: string;
  category: 'consultation' | 'procedure' | 'lab' | 'medication' | 'room' | 'other';
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
}

// Auth types
export interface AuthToken {
  token: string;
  expiresAt: number;
  userId: string;
  role: UserRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData extends LoginCredentials {
  firstName: string;
  lastName: string;
  role: UserRole;
  department?: string;
  phone?: string;
}
