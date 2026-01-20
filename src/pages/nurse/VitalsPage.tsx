import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { recordVitals, getPatientVitals } from '@/services/clinicalService';
import { getAllPatients } from '@/services/patientService';
import { getTodayAppointments } from '@/services/appointmentService';
import { useAuth } from '@/contexts/AuthContext';
import { Patient, Vitals, Appointment } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity, Heart, Thermometer, Wind, Droplets, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function VitalsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [recentVitals, setRecentVitals] = useState<Vitals | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [vitals, setVitals] = useState({
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    heartRate: '',
    temperature: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    weight: '',
    height: '',
    notes: '',
  });

  useEffect(() => {
    loadPatients();
  }, []);

  async function loadPatients() {
    try {
      const [allPatients, appointments] = await Promise.all([
        getAllPatients(),
        getTodayAppointments(),
      ]);
      const checkedInPatientIds = appointments.filter(a => a.status === 'checked-in').map(a => a.patientId);
      const checkedInPatients = allPatients.filter(p => checkedInPatientIds.includes(p.id));
      setPatients(checkedInPatients.length > 0 ? checkedInPatients : allPatients);
    } catch (error) {
      toast.error('Failed to load patients');
    }
  }

  async function handlePatientChange(patientId: string) {
    setSelectedPatientId(patientId);
    try {
      const patientVitals = await getPatientVitals(patientId);
      if (patientVitals.length > 0) {
        setRecentVitals(patientVitals[0]);
      } else {
        setRecentVitals(null);
      }
    } catch (error) {
      console.error('Failed to load recent vitals');
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) {
      toast.error('Please select a patient');
      return;
    }

    setIsSubmitting(true);
    try {
      await recordVitals({
        patientId: selectedPatientId,
        recordedBy: user!.id,
        bloodPressureSystolic: Number(vitals.bloodPressureSystolic),
        bloodPressureDiastolic: Number(vitals.bloodPressureDiastolic),
        heartRate: Number(vitals.heartRate),
        temperature: Number(vitals.temperature),
        respiratoryRate: Number(vitals.respiratoryRate),
        oxygenSaturation: Number(vitals.oxygenSaturation),
        weight: vitals.weight ? Number(vitals.weight) : undefined,
        height: vitals.height ? Number(vitals.height) : undefined,
        notes: vitals.notes || undefined,
      }, user!.id);

      toast.success('Vitals recorded successfully');
      setVitals({
        bloodPressureSystolic: '',
        bloodPressureDiastolic: '',
        heartRate: '',
        temperature: '',
        respiratoryRate: '',
        oxygenSaturation: '',
        weight: '',
        height: '',
        notes: '',
      });
      setSelectedPatientId('');
      setRecentVitals(null);
    } catch (error) {
      toast.error('Failed to record vitals');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Record Vitals" subtitle="Enter patient vital signs">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit}>
            <DataCard title="Vital Signs Entry">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label>Select Patient *</Label>
                  <Select value={selectedPatientId} onValueChange={handlePatientChange}>
                    <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent>
                      {patients.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Activity className="h-4 w-4" />BP Systolic (mmHg) *</Label>
                    <Input type="number" value={vitals.bloodPressureSystolic} onChange={(e) => setVitals(prev => ({ ...prev, bloodPressureSystolic: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Activity className="h-4 w-4" />BP Diastolic (mmHg) *</Label>
                    <Input type="number" value={vitals.bloodPressureDiastolic} onChange={(e) => setVitals(prev => ({ ...prev, bloodPressureDiastolic: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Heart className="h-4 w-4" />Heart Rate (bpm) *</Label>
                    <Input type="number" value={vitals.heartRate} onChange={(e) => setVitals(prev => ({ ...prev, heartRate: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Thermometer className="h-4 w-4" />Temperature (°F) *</Label>
                    <Input type="number" step="0.1" value={vitals.temperature} onChange={(e) => setVitals(prev => ({ ...prev, temperature: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Wind className="h-4 w-4" />Respiratory Rate *</Label>
                    <Input type="number" value={vitals.respiratoryRate} onChange={(e) => setVitals(prev => ({ ...prev, respiratoryRate: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2"><Droplets className="h-4 w-4" />SpO2 (%) *</Label>
                    <Input type="number" value={vitals.oxygenSaturation} onChange={(e) => setVitals(prev => ({ ...prev, oxygenSaturation: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Weight (kg)</Label>
                    <Input type="number" step="0.1" value={vitals.weight} onChange={(e) => setVitals(prev => ({ ...prev, weight: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Height (cm)</Label>
                    <Input type="number" value={vitals.height} onChange={(e) => setVitals(prev => ({ ...prev, height: e.target.value }))} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea value={vitals.notes} onChange={(e) => setVitals(prev => ({ ...prev, notes: e.target.value }))} placeholder="Additional observations..." />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  <Save className="h-4 w-4 mr-2" />{isSubmitting ? 'Saving...' : 'Save Vitals'}
                </Button>
              </div>
            </DataCard>
          </form>
        </div>

        <div>
          <DataCard title="Last Recorded Vitals">
            {recentVitals ? (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Blood Pressure:</span><span className="font-medium">{recentVitals.bloodPressureSystolic}/{recentVitals.bloodPressureDiastolic} mmHg</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Heart Rate:</span><span className="font-medium">{recentVitals.heartRate} bpm</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Temperature:</span><span className="font-medium">{recentVitals.temperature}°F</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Respiratory Rate:</span><span className="font-medium">{recentVitals.respiratoryRate}/min</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">SpO2:</span><span className="font-medium">{recentVitals.oxygenSaturation}%</span></div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">Select a patient to see their last vitals</p>
            )}
          </DataCard>
        </div>
      </div>
    </DashboardLayout>
  );
}
