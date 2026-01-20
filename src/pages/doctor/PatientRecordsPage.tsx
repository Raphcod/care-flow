import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { getAllPatients, searchPatients } from '@/services/patientService';
import { getPatientVitals } from '@/services/clinicalService';
import { Patient, Vitals } from '@/types';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, User, Calendar, Phone, Heart } from 'lucide-react';
import { format, differenceInYears } from 'date-fns';
import { toast } from 'sonner';

export default function PatientRecordsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [vitals, setVitals] = useState<Vitals[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPatients();
  }, []);

  async function loadPatients() {
    setIsLoading(true);
    try {
      const allPatients = await getAllPatients();
      setPatients(allPatients);
    } catch (error) {
      toast.error('Failed to load patients');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSelectPatient(patient: Patient) {
    setSelectedPatient(patient);
    try {
      const patientVitals = await getPatientVitals(patient.id);
      setVitals(patientVitals);
    } catch (error) {
      toast.error('Failed to load patient vitals');
    }
  }

  const filteredPatients = patients.filter(p =>
    p.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.mrn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getAge = (dob: string) => differenceInYears(new Date(), new Date(dob));

  return (
    <DashboardLayout title="Patient Records" subtitle="View and manage patient medical records">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className="lg:col-span-1">
          <DataCard title="Patients">
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search patients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {filteredPatients.map(patient => (
                  <button
                    key={patient.id}
                    onClick={() => handleSelectPatient(patient)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedPatient?.id === patient.id ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                        <p className="text-xs text-muted-foreground">{patient.mrn}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </DataCard>
        </div>

        {/* Patient Details */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPatient ? (
            <>
              <DataCard title="Patient Information">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Full Name</p>
                    <p className="font-medium">{selectedPatient.firstName} {selectedPatient.lastName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">MRN</p>
                    <p className="font-mono">{selectedPatient.mrn}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Age / Gender</p>
                    <p className="font-medium">{getAge(selectedPatient.dateOfBirth)} yrs / {selectedPatient.gender}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Blood Type</p>
                    <p className="font-medium">{selectedPatient.bloodType || 'Unknown'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{selectedPatient.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedPatient.email || '-'}</p>
                  </div>
                </div>
                {selectedPatient.allergies.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm text-muted-foreground mb-2">Allergies</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedPatient.allergies.map((allergy, i) => (
                        <Badge key={i} variant="destructive">{allergy}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </DataCard>

              <DataCard title="Recent Vitals">
                {vitals.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">No vitals recorded</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>BP</TableHead>
                        <TableHead>HR</TableHead>
                        <TableHead>Temp</TableHead>
                        <TableHead>SpO2</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {vitals.slice(0, 5).map(v => (
                        <TableRow key={v.id}>
                          <TableCell>{format(new Date(v.recordedAt), 'MMM d, HH:mm')}</TableCell>
                          <TableCell>{v.bloodPressureSystolic}/{v.bloodPressureDiastolic}</TableCell>
                          <TableCell>{v.heartRate} bpm</TableCell>
                          <TableCell>{v.temperature}°F</TableCell>
                          <TableCell>{v.oxygenSaturation}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </DataCard>
            </>
          ) : (
            <DataCard title="Patient Details">
              <p className="text-center text-muted-foreground py-8">Select a patient to view their records</p>
            </DataCard>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
