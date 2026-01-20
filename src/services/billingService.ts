import { v4 as uuidv4 } from 'uuid';
import { Bill, BillItem } from '@/types';
import { 
  addRecord, 
  updateRecord, 
  getRecord, 
  getAllRecords,
  getRecordsByIndex 
} from '@/lib/database';
import { logAudit } from './auditService';

export async function createBill(
  billData: Omit<Bill, 'id' | 'createdAt' | 'status' | 'paidAmount'>,
  userId: string
): Promise<Bill> {
  const bill: Bill = {
    ...billData,
    id: uuidv4(),
    status: 'pending',
    paidAmount: 0,
    createdBy: userId,
    createdAt: new Date().toISOString(),
  };
  
  await addRecord('bills', bill);
  await logAudit(userId, 'CREATE', 'bill', bill.id, `Bill created for patient`);
  
  return bill;
}

export async function updateBill(
  billId: string,
  updates: Partial<Bill>,
  userId: string
): Promise<Bill> {
  const bill = await getRecord('bills', billId);
  
  if (!bill) {
    throw new Error('Bill not found');
  }
  
  const updatedBill: Bill = {
    ...bill,
    ...updates,
    id: bill.id,
  };
  
  await updateRecord('bills', updatedBill);
  await logAudit(userId, 'UPDATE', 'bill', billId, `Bill status: ${updates.status || 'updated'}`);
  
  return updatedBill;
}

export async function processPayment(
  billId: string,
  amount: number,
  paymentMethod: string,
  userId: string
): Promise<Bill> {
  const bill = await getRecord('bills', billId);
  
  if (!bill) {
    throw new Error('Bill not found');
  }
  
  const newPaidAmount = bill.paidAmount + amount;
  let newStatus: Bill['status'] = 'partial';
  
  if (newPaidAmount >= bill.total) {
    newStatus = 'paid';
  }
  
  const updatedBill = await updateBill(billId, {
    paidAmount: newPaidAmount,
    status: newStatus,
    paymentMethod,
    paidAt: newStatus === 'paid' ? new Date().toISOString() : undefined,
  }, userId);
  
  await logAudit(userId, 'PAYMENT', 'bill', billId, `Payment of ${amount} received via ${paymentMethod}`);
  
  return updatedBill;
}

export async function getBill(billId: string): Promise<Bill | undefined> {
  return getRecord('bills', billId);
}

export async function getAllBills(): Promise<Bill[]> {
  return getAllRecords('bills');
}

export async function getPatientBills(patientId: string): Promise<Bill[]> {
  return getRecordsByIndex('bills', 'by-patient', patientId);
}

export async function getPendingBills(): Promise<Bill[]> {
  return getRecordsByIndex('bills', 'by-status', 'pending');
}

export function calculateBillTotal(items: BillItem[]): { subtotal: number; tax: number; total: number } {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.05; // 5% tax rate
  const total = subtotal + tax;
  
  return { subtotal, tax, total };
}

export function createBillItem(
  description: string,
  category: BillItem['category'],
  quantity: number,
  unitPrice: number
): BillItem {
  return {
    id: uuidv4(),
    description,
    category,
    quantity,
    unitPrice,
    total: quantity * unitPrice,
  };
}
