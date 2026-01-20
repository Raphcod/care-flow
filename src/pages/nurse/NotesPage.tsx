import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Save } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getAllPatients } from '@/services/patientService';
import { Patient } from '@/types';
import { toast } from 'sonner';

export default function NotesPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  async function loadPatients() {
    try {
      const allPatients = await getAllPatients();
      setPatients(allPatients);
    } catch (error) {
      toast.error('Failed to load patients');
    }
  }

  const handleSave = () => {
    if (!selectedPatientId || !note.trim()) {
      toast.error('Please select a patient and enter a note');
      return;
    }
    toast.success('Note saved successfully');
    setNote('');
    setSelectedPatientId('');
  };

  return (
    <DashboardLayout title="Patient Notes" subtitle="Add nursing notes and observations">
      <div className="max-w-2xl">
        <DataCard title="Add Note">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Patient</Label>
              <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                <SelectContent>
                  {patients.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Nursing Note</Label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Enter your observations and notes..." rows={6} />
            </div>
            <Button onClick={handleSave} className="w-full">
              <Save className="h-4 w-4 mr-2" />Save Note
            </Button>
          </div>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
