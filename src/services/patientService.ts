import { v4 as uuidv4 } from 'uuid';
import { Patient } from '@/types';
import { 
  addRecord, 
  updateRecord, 
  deleteRecord, 
  getRecord, 
  getAllRecords,
  getRecordsByIndex 
} from '@/lib/database';
import { logAudit } from './auditService';

// Generate MRN (Medical Record Number)
function generateMRN(): string {
  const prefix = 'MRN';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

export async function createPatient(
  patientData: Omit<Patient, 'id' | 'mrn' | 'createdAt' | 'updatedAt'>,
  userId: string
): Promise<Patient> {
  const now = new Date().toISOString();
  
  const patient: Patient = {
    ...patientData,
    id: uuidv4(),
    mrn: generateMRN(),
    createdAt: now,
    updatedAt: now,
  };
  
  await addRecord('patients', patient);
  await logAudit(userId, 'CREATE', 'patient', patient.id, `Patient ${patient.firstName} ${patient.lastName} registered`);
  
  return patient;
}

export async function updatePatient(
  patientId: string,
  updates: Partial<Patient>,
  userId: string
): Promise<Patient> {
  const patient = await getRecord('patients', patientId);
  
  if (!patient) {
    throw new Error('Patient not found');
  }
  
  const updatedPatient: Patient = {
    ...patient,
    ...updates,
    id: patient.id,
    mrn: patient.mrn,
    updatedAt: new Date().toISOString(),
  };
  
  await updateRecord('patients', updatedPatient);
  await logAudit(userId, 'UPDATE', 'patient', patientId, `Patient record updated`);
  
  return updatedPatient;
}

export async function getPatient(patientId: string): Promise<Patient | undefined> {
  return getRecord('patients', patientId);
}

export async function getPatientByMRN(mrn: string): Promise<Patient | undefined> {
  const patients = await getRecordsByIndex('patients', 'by-mrn', mrn);
  return patients[0];
}

export async function getAllPatients(): Promise<Patient[]> {
  return getAllRecords('patients');
}

export async function searchPatients(query: string): Promise<Patient[]> {
  const allPatients = await getAllPatients();
  const lowerQuery = query.toLowerCase();
  
  return allPatients.filter(patient => 
    patient.firstName.toLowerCase().includes(lowerQuery) ||
    patient.lastName.toLowerCase().includes(lowerQuery) ||
    patient.mrn.toLowerCase().includes(lowerQuery) ||
    patient.phone.includes(query)
  );
}

export async function deletePatient(patientId: string, userId: string): Promise<void> {
  await deleteRecord('patients', patientId);
  await logAudit(userId, 'DELETE', 'patient', patientId, 'Patient record deleted');
}
