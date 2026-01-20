import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { getAllLabRequests, createLabRequest } from '@/services/labService';
import { getAllPatients } from '@/services/patientService';
import { useAuth } from '@/contexts/AuthContext';
import { LabRequest, Patient } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, FlaskConical, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  'in-progress': 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
};

const testTypes = ['Complete Blood Count', 'Basic Metabolic Panel', 'Lipid Panel', 'Urinalysis', 'Liver Function', 'Thyroid Panel', 'Blood Glucose', 'HbA1c', 'Chest X-Ray', 'ECG'];

export default function LabRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<LabRequest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [newRequest, setNewRequest] = useState({
    patientId: '',
    testType: '',
    priority: 'routine' as const,
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [allRequests, allPatients] = await Promise.all([
        getAllLabRequests(),
        getAllPatients(),
      ]);
      setRequests(allRequests.filter(r => r.requestedBy === user?.id));
      setPatients(allPatients);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown';
  };

  const handleCreateRequest = async () => {
    if (!newRequest.patientId || !newRequest.testType) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await createLabRequest({
        patientId: newRequest.patientId,
        requestedBy: user!.id,
        testType: newRequest.testType,
        priority: newRequest.priority,
        notes: newRequest.notes || undefined,
      }, user!.id);

      toast.success('Lab request created');
      setIsDialogOpen(false);
      setNewRequest({ patientId: '', testType: '', priority: 'routine', notes: '' });
      loadData();
    } catch (error) {
      toast.error('Failed to create request');
    }
  };

  return (
    <DashboardLayout title="Lab Requests" subtitle="Order and track laboratory tests">
      <div className="space-y-6">
        <div className="flex justify-end">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />New Lab Request</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Lab Test</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Patient *</Label>
                  <Select value={newRequest.patientId} onValueChange={(v) => setNewRequest(prev => ({ ...prev, patientId: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent>
                      {patients.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.mrn})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Test Type *</Label>
                  <Select value={newRequest.testType} onValueChange={(v) => setNewRequest(prev => ({ ...prev, testType: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select test" /></SelectTrigger>
                    <SelectContent>
                      {testTypes.map(t => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select value={newRequest.priority} onValueChange={(v: any) => setNewRequest(prev => ({ ...prev, priority: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="routine">Routine</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="stat">STAT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea value={newRequest.notes} onChange={(e) => setNewRequest(prev => ({ ...prev, notes: e.target.value }))} />
                </div>
                <Button className="w-full" onClick={handleCreateRequest}>Submit Request</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <DataCard title="My Lab Requests">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Test</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No lab requests</TableCell>
                </TableRow>
              ) : (
                requests.map(req => (
                  <TableRow key={req.id}>
                    <TableCell>{format(new Date(req.requestedAt), 'MMM d, yyyy')}</TableCell>
                    <TableCell>{getPatientName(req.patientId)}</TableCell>
                    <TableCell>{req.testType}</TableCell>
                    <TableCell className="capitalize">{req.priority}</TableCell>
                    <TableCell><Badge className={statusColors[req.status]}>{req.status}</Badge></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
