import { v4 as uuidv4 } from 'uuid';
import { Vitals, Diagnosis, Prescription } from '@/types';
import { 
  addRecord, 
  updateRecord, 
  getRecord, 
  getAllRecords,
  getRecordsByIndex 
} from '@/lib/database';
import { logAudit } from './auditService';

// Vitals Management
export async function recordVitals(
  vitalsData: Omit<Vitals, 'id' | 'recordedAt'>,
  userId: string
): Promise<Vitals> {
  const vitals: Vitals = {
    ...vitalsData,
    id: uuidv4(),
    recordedAt: new Date().toISOString(),
  };
  
  await addRecord('vitals', vitals);
  await logAudit(userId, 'CREATE', 'vitals', vitals.id, 'Vitals recorded');
  
  return vitals;
}

export async function getPatientVitals(patientId: string): Promise<Vitals[]> {
  const vitals = await getRecordsByIndex('vitals', 'by-patient', patientId);
  return vitals.sort((a, b) => 
    new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  );
}

export async function getLatestVitals(patientId: string): Promise<Vitals | undefined> {
  const vitals = await getPatientVitals(patientId);
  return vitals[0];
}

// Diagnosis Management
export async function createDiagnosis(
  diagnosisData: Omit<Diagnosis, 'id' | 'createdAt'>,
  userId: string
): Promise<Diagnosis> {
  const diagnosis: Diagnosis = {
    ...diagnosisData,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  
  await addRecord('diagnoses', diagnosis);
  await logAudit(userId, 'CREATE', 'diagnosis', diagnosis.id, `Diagnosis: ${diagnosis.description}`);
  
  return diagnosis;
}

export async function updateDiagnosis(
  diagnosisId: string,
  updates: Partial<Diagnosis>,
  userId: string
): Promise<Diagnosis> {
  const diagnosis = await getRecord('diagnoses', diagnosisId);
  
  if (!diagnosis) {
    throw new Error('Diagnosis not found');
  }
  
  const updatedDiagnosis: Diagnosis = {
    ...diagnosis,
    ...updates,
    id: diagnosis.id,
  };
  
  await updateRecord('diagnoses', updatedDiagnosis);
  await logAudit(userId, 'UPDATE', 'diagnosis', diagnosisId, 'Diagnosis updated');
  
  return updatedDiagnosis;
}

export async function getPatientDiagnoses(patientId: string): Promise<Diagnosis[]> {
  return getRecordsByIndex('diagnoses', 'by-patient', patientId);
}

export async function getDiagnosesByDoctor(doctorId: string): Promise<Diagnosis[]> {
  return getRecordsByIndex('diagnoses', 'by-doctor', doctorId);
}

// Prescription helpers
export function createPrescription(
  diagnosisId: string,
  prescriptionData: Omit<Prescription, 'id' | 'diagnosisId' | 'dispensed'>
): Prescription {
  return {
    ...prescriptionData,
    id: uuidv4(),
    diagnosisId,
    dispensed: false,
  };
}
