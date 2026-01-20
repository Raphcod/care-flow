import { v4 as uuidv4 } from 'uuid';
import { LabRequest, LabResult } from '@/types';
import { 
  addRecord, 
  updateRecord, 
  getRecord, 
  getAllRecords,
  getRecordsByIndex 
} from '@/lib/database';
import { logAudit } from './auditService';

export async function createLabRequest(
  requestData: Omit<LabRequest, 'id' | 'status' | 'requestedAt'>,
  userId: string
): Promise<LabRequest> {
  const labRequest: LabRequest = {
    ...requestData,
    id: uuidv4(),
    status: 'pending',
    requestedAt: new Date().toISOString(),
  };
  
  await addRecord('labRequests', labRequest);
  await logAudit(userId, 'CREATE', 'labRequest', labRequest.id, `Lab test requested: ${labRequest.testType}`);
  
  return labRequest;
}

export async function updateLabRequest(
  requestId: string,
  updates: Partial<LabRequest>,
  userId: string
): Promise<LabRequest> {
  const request = await getRecord('labRequests', requestId);
  
  if (!request) {
    throw new Error('Lab request not found');
  }
  
  const updatedRequest: LabRequest = {
    ...request,
    ...updates,
    id: request.id,
  };
  
  await updateRecord('labRequests', updatedRequest);
  await logAudit(userId, 'UPDATE', 'labRequest', requestId, `Lab request status: ${updates.status || 'updated'}`);
  
  return updatedRequest;
}

export async function addLabResult(
  requestId: string,
  resultData: Omit<LabResult, 'id' | 'labRequestId' | 'completedAt'>,
  userId: string
): Promise<LabRequest> {
  const request = await getRecord('labRequests', requestId);
  
  if (!request) {
    throw new Error('Lab request not found');
  }
  
  const result: LabResult = {
    ...resultData,
    id: uuidv4(),
    labRequestId: requestId,
    completedAt: new Date().toISOString(),
  };
  
  const updatedRequest: LabRequest = {
    ...request,
    status: 'completed',
    result,
    completedAt: result.completedAt,
  };
  
  await updateRecord('labRequests', updatedRequest);
  await logAudit(userId, 'CREATE', 'labResult', result.id, `Lab result added for ${request.testType}`);
  
  return updatedRequest;
}

export async function getLabRequest(requestId: string): Promise<LabRequest | undefined> {
  return getRecord('labRequests', requestId);
}

export async function getAllLabRequests(): Promise<LabRequest[]> {
  return getAllRecords('labRequests');
}

export async function getPatientLabRequests(patientId: string): Promise<LabRequest[]> {
  return getRecordsByIndex('labRequests', 'by-patient', patientId);
}

export async function getPendingLabRequests(): Promise<LabRequest[]> {
  return getRecordsByIndex('labRequests', 'by-status', 'pending');
}

export async function getInProgressLabRequests(): Promise<LabRequest[]> {
  return getRecordsByIndex('labRequests', 'by-status', 'in-progress');
}

export async function getCompletedLabRequests(): Promise<LabRequest[]> {
  return getRecordsByIndex('labRequests', 'by-status', 'completed');
}
