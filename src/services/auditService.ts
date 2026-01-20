import { v4 as uuidv4 } from 'uuid';
import { AuditLog } from '@/types';
import { addRecord, getAllRecords, getRecordsByIndex } from '@/lib/database';

export async function logAudit(
  userId: string,
  action: string,
  resource: string,
  resourceId?: string,
  details?: string
): Promise<void> {
  const log: AuditLog = {
    id: uuidv4(),
    userId,
    action,
    resource,
    resourceId,
    details: details || '',
    timestamp: new Date().toISOString(),
  };
  
  await addRecord('auditLogs', log);
}

export async function getAuditLogs(): Promise<AuditLog[]> {
  const logs = await getAllRecords('auditLogs');
  return logs.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export async function getAuditLogsByUser(userId: string): Promise<AuditLog[]> {
  return getRecordsByIndex('auditLogs', 'by-user', userId);
}
