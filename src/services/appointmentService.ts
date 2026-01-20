import { v4 as uuidv4 } from 'uuid';
import { Appointment } from '@/types';
import { 
  addRecord, 
  updateRecord, 
  deleteRecord, 
  getRecord, 
  getAllRecords,
  getRecordsByIndex 
} from '@/lib/database';
import { logAudit } from './auditService';

export async function createAppointment(
  appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>,
  userId: string
): Promise<Appointment> {
  const now = new Date().toISOString();
  
  const appointment: Appointment = {
    ...appointmentData,
    id: uuidv4(),
    createdAt: now,
    updatedAt: now,
  };
  
  await addRecord('appointments', appointment);
  await logAudit(userId, 'CREATE', 'appointment', appointment.id, 'Appointment scheduled');
  
  return appointment;
}

export async function updateAppointment(
  appointmentId: string,
  updates: Partial<Appointment>,
  userId: string
): Promise<Appointment> {
  const appointment = await getRecord('appointments', appointmentId);
  
  if (!appointment) {
    throw new Error('Appointment not found');
  }
  
  const updatedAppointment: Appointment = {
    ...appointment,
    ...updates,
    id: appointment.id,
    updatedAt: new Date().toISOString(),
  };
  
  await updateRecord('appointments', updatedAppointment);
  await logAudit(userId, 'UPDATE', 'appointment', appointmentId, `Appointment status: ${updates.status || 'updated'}`);
  
  return updatedAppointment;
}

export async function getAppointment(appointmentId: string): Promise<Appointment | undefined> {
  return getRecord('appointments', appointmentId);
}

export async function getAllAppointments(): Promise<Appointment[]> {
  return getAllRecords('appointments');
}

export async function getAppointmentsByPatient(patientId: string): Promise<Appointment[]> {
  return getRecordsByIndex('appointments', 'by-patient', patientId);
}

export async function getAppointmentsByDoctor(doctorId: string): Promise<Appointment[]> {
  return getRecordsByIndex('appointments', 'by-doctor', doctorId);
}

export async function getAppointmentsByDate(date: string): Promise<Appointment[]> {
  return getRecordsByIndex('appointments', 'by-date', date);
}

export async function getTodayAppointments(): Promise<Appointment[]> {
  const today = new Date().toISOString().split('T')[0];
  return getAppointmentsByDate(today);
}

export async function cancelAppointment(appointmentId: string, userId: string): Promise<void> {
  const appointment = await getRecord('appointments', appointmentId);
  
  if (appointment) {
    await updateAppointment(appointmentId, { status: 'cancelled' }, userId);
  }
}

export async function deleteAppointment(appointmentId: string, userId: string): Promise<void> {
  await deleteRecord('appointments', appointmentId);
  await logAudit(userId, 'DELETE', 'appointment', appointmentId, 'Appointment deleted');
}
