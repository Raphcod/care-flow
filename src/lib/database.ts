import { openDB, IDBPDatabase } from 'idb';
import { 
  User, Patient, Appointment, Vitals, Diagnosis, 
  LabRequest, Medication, Bill, AuditLog 
} from '@/types';

interface HMSDatabase {
  users: {
    key: string;
    value: User;
    indexes: { 'by-email': string; 'by-role': string };
  };
  patients: {
    key: string;
    value: Patient;
    indexes: { 'by-mrn': string; 'by-name': string };
  };
  appointments: {
    key: string;
    value: Appointment;
    indexes: { 'by-patient': string; 'by-doctor': string; 'by-date': string };
  };
  vitals: {
    key: string;
    value: Vitals;
    indexes: { 'by-patient': string };
  };
  diagnoses: {
    key: string;
    value: Diagnosis;
    indexes: { 'by-patient': string; 'by-doctor': string };
  };
  labRequests: {
    key: string;
    value: LabRequest;
    indexes: { 'by-patient': string; 'by-status': string };
  };
  medications: {
    key: string;
    value: Medication;
    indexes: { 'by-name': string; 'by-category': string };
  };
  bills: {
    key: string;
    value: Bill;
    indexes: { 'by-patient': string; 'by-status': string };
  };
  auditLogs: {
    key: string;
    value: AuditLog;
    indexes: { 'by-user': string; 'by-timestamp': string };
  };
}

const DB_NAME = 'medcare-hms';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<HMSDatabase> | null = null;

export async function getDB(): Promise<IDBPDatabase<HMSDatabase>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<HMSDatabase>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Users store
      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'id' });
        userStore.createIndex('by-email', 'email', { unique: true });
        userStore.createIndex('by-role', 'role');
      }

      // Patients store
      if (!db.objectStoreNames.contains('patients')) {
        const patientStore = db.createObjectStore('patients', { keyPath: 'id' });
        patientStore.createIndex('by-mrn', 'mrn', { unique: true });
        patientStore.createIndex('by-name', 'lastName');
      }

      // Appointments store
      if (!db.objectStoreNames.contains('appointments')) {
        const appointmentStore = db.createObjectStore('appointments', { keyPath: 'id' });
        appointmentStore.createIndex('by-patient', 'patientId');
        appointmentStore.createIndex('by-doctor', 'doctorId');
        appointmentStore.createIndex('by-date', 'date');
      }

      // Vitals store
      if (!db.objectStoreNames.contains('vitals')) {
        const vitalsStore = db.createObjectStore('vitals', { keyPath: 'id' });
        vitalsStore.createIndex('by-patient', 'patientId');
      }

      // Diagnoses store
      if (!db.objectStoreNames.contains('diagnoses')) {
        const diagnosesStore = db.createObjectStore('diagnoses', { keyPath: 'id' });
        diagnosesStore.createIndex('by-patient', 'patientId');
        diagnosesStore.createIndex('by-doctor', 'doctorId');
      }

      // Lab Requests store
      if (!db.objectStoreNames.contains('labRequests')) {
        const labStore = db.createObjectStore('labRequests', { keyPath: 'id' });
        labStore.createIndex('by-patient', 'patientId');
        labStore.createIndex('by-status', 'status');
      }

      // Medications store
      if (!db.objectStoreNames.contains('medications')) {
        const medStore = db.createObjectStore('medications', { keyPath: 'id' });
        medStore.createIndex('by-name', 'name');
        medStore.createIndex('by-category', 'category');
      }

      // Bills store
      if (!db.objectStoreNames.contains('bills')) {
        const billStore = db.createObjectStore('bills', { keyPath: 'id' });
        billStore.createIndex('by-patient', 'patientId');
        billStore.createIndex('by-status', 'status');
      }

      // Audit Logs store
      if (!db.objectStoreNames.contains('auditLogs')) {
        const auditStore = db.createObjectStore('auditLogs', { keyPath: 'id' });
        auditStore.createIndex('by-user', 'userId');
        auditStore.createIndex('by-timestamp', 'timestamp');
      }
    },
  });

  return dbInstance;
}

// Type-safe store names
type StoreNames = 'users' | 'patients' | 'appointments' | 'vitals' | 'diagnoses' | 'labRequests' | 'medications' | 'bills' | 'auditLogs';

// Generic CRUD operations
export async function addRecord<T extends StoreNames>(
  storeName: T,
  record: HMSDatabase[T]['value']
): Promise<string> {
  const db = await getDB();
  await db.add(storeName as any, record as any);
  return (record as any).id;
}

export async function updateRecord<T extends StoreNames>(
  storeName: T,
  record: HMSDatabase[T]['value']
): Promise<void> {
  const db = await getDB();
  await db.put(storeName as any, record as any);
}

export async function deleteRecord<T extends StoreNames>(
  storeName: T,
  id: string
): Promise<void> {
  const db = await getDB();
  await db.delete(storeName as any, id);
}

export async function getRecord<T extends StoreNames>(
  storeName: T,
  id: string
): Promise<HMSDatabase[T]['value'] | undefined> {
  const db = await getDB();
  return db.get(storeName as any, id) as Promise<HMSDatabase[T]['value'] | undefined>;
}

export async function getAllRecords<T extends StoreNames>(
  storeName: T
): Promise<HMSDatabase[T]['value'][]> {
  const db = await getDB();
  return db.getAll(storeName as any) as Promise<HMSDatabase[T]['value'][]>;
}

export async function getRecordsByIndex<T extends StoreNames>(
  storeName: T,
  indexName: string,
  value: string
): Promise<HMSDatabase[T]['value'][]> {
  const db = await getDB();
  return db.getAllFromIndex(storeName as any, indexName as any, value) as Promise<HMSDatabase[T]['value'][]>;
}

export async function clearStore<T extends StoreNames>(
  storeName: T
): Promise<void> {
  const db = await getDB();
  await db.clear(storeName as any);
}
