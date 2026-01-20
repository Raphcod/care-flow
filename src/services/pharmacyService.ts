import { v4 as uuidv4 } from 'uuid';
import { Medication, Prescription, Diagnosis } from '@/types';
import { 
  addRecord, 
  updateRecord, 
  deleteRecord,
  getRecord, 
  getAllRecords,
  getRecordsByIndex 
} from '@/lib/database';
import { logAudit } from './auditService';

// Medication Inventory Management
export async function addMedication(
  medicationData: Omit<Medication, 'id'>,
  userId: string
): Promise<Medication> {
  const medication: Medication = {
    ...medicationData,
    id: uuidv4(),
  };
  
  await addRecord('medications', medication);
  await logAudit(userId, 'CREATE', 'medication', medication.id, `Medication added: ${medication.name}`);
  
  return medication;
}

export async function updateMedication(
  medicationId: string,
  updates: Partial<Medication>,
  userId: string
): Promise<Medication> {
  const medication = await getRecord('medications', medicationId);
  
  if (!medication) {
    throw new Error('Medication not found');
  }
  
  const updatedMedication: Medication = {
    ...medication,
    ...updates,
    id: medication.id,
  };
  
  await updateRecord('medications', updatedMedication);
  await logAudit(userId, 'UPDATE', 'medication', medicationId, 'Medication updated');
  
  return updatedMedication;
}

export async function getMedication(medicationId: string): Promise<Medication | undefined> {
  return getRecord('medications', medicationId);
}

export async function getAllMedications(): Promise<Medication[]> {
  return getAllRecords('medications');
}

export async function searchMedications(query: string): Promise<Medication[]> {
  const allMedications = await getAllMedications();
  const lowerQuery = query.toLowerCase();
  
  return allMedications.filter(med => 
    med.name.toLowerCase().includes(lowerQuery) ||
    med.genericName.toLowerCase().includes(lowerQuery) ||
    med.category.toLowerCase().includes(lowerQuery)
  );
}

export async function getLowStockMedications(): Promise<Medication[]> {
  const allMedications = await getAllMedications();
  return allMedications.filter(med => med.stockQuantity <= med.reorderLevel);
}

export async function getExpiringSoonMedications(daysThreshold: number = 30): Promise<Medication[]> {
  const allMedications = await getAllMedications();
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);
  
  return allMedications.filter(med => new Date(med.expiryDate) <= thresholdDate);
}

export async function updateStock(
  medicationId: string,
  quantityChange: number,
  userId: string
): Promise<Medication> {
  const medication = await getRecord('medications', medicationId);
  
  if (!medication) {
    throw new Error('Medication not found');
  }
  
  const newQuantity = medication.stockQuantity + quantityChange;
  
  if (newQuantity < 0) {
    throw new Error('Insufficient stock');
  }
  
  return updateMedication(medicationId, { stockQuantity: newQuantity }, userId);
}

export async function dispenseMedication(
  prescriptionId: string,
  diagnosisId: string,
  userId: string
): Promise<void> {
  // In a real system, this would update the prescription in the diagnosis record
  // For now, we log the dispensation
  await logAudit(userId, 'DISPENSE', 'prescription', prescriptionId, `Prescription dispensed from diagnosis ${diagnosisId}`);
}

export async function deleteMedication(medicationId: string, userId: string): Promise<void> {
  await deleteRecord('medications', medicationId);
  await logAudit(userId, 'DELETE', 'medication', medicationId, 'Medication removed from inventory');
}
