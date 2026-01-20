import { v4 as uuidv4 } from 'uuid';
import { User, Patient, Medication, Appointment } from '@/types';
import { addRecord, getAllRecords } from './database';

const SEED_KEY = 'hms_data_seeded';

export async function isDataSeeded(): Promise<boolean> {
  return localStorage.getItem(SEED_KEY) === 'true';
}

export async function seedInitialData(): Promise<void> {
  const now = new Date().toISOString();
  const today = new Date().toISOString().split('T')[0];

  // Create demo users
  const users: User[] = [
    {
      id: uuidv4(),
      email: 'admin@medcare.com',
      firstName: 'System',
      lastName: 'Admin',
      role: 'admin',
      department: 'Administration',
      phone: '555-0100',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      email: 'dr.smith@medcare.com',
      firstName: 'John',
      lastName: 'Smith',
      role: 'doctor',
      department: 'Internal Medicine',
      phone: '555-0101',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      email: 'dr.johnson@medcare.com',
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: 'doctor',
      department: 'Cardiology',
      phone: '555-0102',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      email: 'nurse.williams@medcare.com',
      firstName: 'Emily',
      lastName: 'Williams',
      role: 'nurse',
      department: 'General Ward',
      phone: '555-0103',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      email: 'reception@medcare.com',
      firstName: 'Michael',
      lastName: 'Brown',
      role: 'receptionist',
      department: 'Front Desk',
      phone: '555-0104',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      email: 'lab@medcare.com',
      firstName: 'David',
      lastName: 'Lee',
      role: 'lab_technician',
      department: 'Laboratory',
      phone: '555-0105',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      email: 'pharmacy@medcare.com',
      firstName: 'Lisa',
      lastName: 'Chen',
      role: 'pharmacist',
      department: 'Pharmacy',
      phone: '555-0106',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  // Store users and passwords
  const passwords: Record<string, string> = {};
  for (const user of users) {
    await addRecord('users', user);
    // Simple hash of 'password123'
    passwords[user.id] = simpleHash('password123');
  }
  localStorage.setItem('hms_passwords', JSON.stringify(passwords));

  // Create demo patients
  const patients: Patient[] = [
    {
      id: uuidv4(),
      mrn: 'MRN001ABC',
      firstName: 'Robert',
      lastName: 'Anderson',
      dateOfBirth: '1985-03-15',
      gender: 'male',
      bloodType: 'O+',
      phone: '555-1001',
      email: 'robert.anderson@email.com',
      address: '123 Main St, Springfield, IL 62701',
      emergencyContact: {
        name: 'Mary Anderson',
        relationship: 'Spouse',
        phone: '555-1002',
      },
      insuranceInfo: {
        provider: 'BlueCross BlueShield',
        policyNumber: 'BC123456789',
      },
      allergies: ['Penicillin'],
      medicalHistory: ['Hypertension', 'Type 2 Diabetes'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      mrn: 'MRN002DEF',
      firstName: 'Jennifer',
      lastName: 'Martinez',
      dateOfBirth: '1990-07-22',
      gender: 'female',
      bloodType: 'A+',
      phone: '555-1003',
      email: 'jennifer.martinez@email.com',
      address: '456 Oak Ave, Springfield, IL 62702',
      emergencyContact: {
        name: 'Carlos Martinez',
        relationship: 'Brother',
        phone: '555-1004',
      },
      allergies: [],
      medicalHistory: ['Asthma'],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      mrn: 'MRN003GHI',
      firstName: 'William',
      lastName: 'Thompson',
      dateOfBirth: '1972-11-08',
      gender: 'male',
      bloodType: 'B-',
      phone: '555-1005',
      address: '789 Elm St, Springfield, IL 62703',
      emergencyContact: {
        name: 'Susan Thompson',
        relationship: 'Wife',
        phone: '555-1006',
      },
      allergies: ['Sulfa drugs', 'Latex'],
      medicalHistory: ['Coronary Artery Disease', 'Hyperlipidemia'],
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const patient of patients) {
    await addRecord('patients', patient);
  }

  // Create demo medications
  const medications: Medication[] = [
    {
      id: uuidv4(),
      name: 'Metformin',
      genericName: 'Metformin Hydrochloride',
      category: 'Antidiabetic',
      dosageForm: 'Tablet',
      strength: '500mg',
      manufacturer: 'Generic Pharma',
      stockQuantity: 500,
      reorderLevel: 100,
      unitPrice: 0.25,
      expiryDate: '2026-06-30',
      batchNumber: 'MET2024001',
      location: 'Shelf A-1',
      isActive: true,
    },
    {
      id: uuidv4(),
      name: 'Lisinopril',
      genericName: 'Lisinopril',
      category: 'ACE Inhibitor',
      dosageForm: 'Tablet',
      strength: '10mg',
      manufacturer: 'CardioMed Inc',
      stockQuantity: 350,
      reorderLevel: 75,
      unitPrice: 0.35,
      expiryDate: '2026-03-15',
      batchNumber: 'LIS2024002',
      location: 'Shelf A-2',
      isActive: true,
    },
    {
      id: uuidv4(),
      name: 'Amoxicillin',
      genericName: 'Amoxicillin Trihydrate',
      category: 'Antibiotic',
      dosageForm: 'Capsule',
      strength: '500mg',
      manufacturer: 'AntiBio Labs',
      stockQuantity: 200,
      reorderLevel: 50,
      unitPrice: 0.45,
      expiryDate: '2025-12-31',
      batchNumber: 'AMX2024003',
      location: 'Shelf B-1',
      isActive: true,
    },
    {
      id: uuidv4(),
      name: 'Omeprazole',
      genericName: 'Omeprazole',
      category: 'Proton Pump Inhibitor',
      dosageForm: 'Capsule',
      strength: '20mg',
      manufacturer: 'GastroMed Corp',
      stockQuantity: 400,
      reorderLevel: 80,
      unitPrice: 0.40,
      expiryDate: '2026-09-30',
      batchNumber: 'OME2024004',
      location: 'Shelf B-2',
      isActive: true,
    },
    {
      id: uuidv4(),
      name: 'Atorvastatin',
      genericName: 'Atorvastatin Calcium',
      category: 'Statin',
      dosageForm: 'Tablet',
      strength: '20mg',
      manufacturer: 'LipidCare Pharma',
      stockQuantity: 45,
      reorderLevel: 60,
      unitPrice: 0.55,
      expiryDate: '2026-04-30',
      batchNumber: 'ATV2024005',
      location: 'Shelf C-1',
      isActive: true,
    },
  ];

  for (const medication of medications) {
    await addRecord('medications', medication);
  }

  // Create demo appointments
  const doctorIds = users.filter(u => u.role === 'doctor').map(u => u.id);
  const appointments: Appointment[] = [
    {
      id: uuidv4(),
      patientId: patients[0].id,
      doctorId: doctorIds[0],
      date: today,
      time: '09:00',
      duration: 30,
      type: 'follow-up',
      status: 'scheduled',
      reason: 'Diabetes follow-up',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      patientId: patients[1].id,
      doctorId: doctorIds[0],
      date: today,
      time: '10:00',
      duration: 30,
      type: 'consultation',
      status: 'checked-in',
      reason: 'Respiratory symptoms',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uuidv4(),
      patientId: patients[2].id,
      doctorId: doctorIds[1],
      date: today,
      time: '11:00',
      duration: 45,
      type: 'consultation',
      status: 'scheduled',
      reason: 'Cardiac evaluation',
      createdAt: now,
      updatedAt: now,
    },
  ];

  for (const appointment of appointments) {
    await addRecord('appointments', appointment);
  }

  localStorage.setItem(SEED_KEY, 'true');
}

function simpleHash(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}

export async function resetSeedData(): Promise<void> {
  localStorage.removeItem(SEED_KEY);
  localStorage.removeItem('hms_passwords');
  localStorage.removeItem('hms_reset_tokens');
  // Clear IndexedDB would require deleting the database
  window.location.reload();
}
