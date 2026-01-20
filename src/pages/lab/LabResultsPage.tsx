import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { getAllLabRequests, addLabResult } from '@/services/labService';
import { getAllPatients } from '@/services/patientService';
import { useAuth } from '@/contexts/AuthContext';
import { LabRequest, Patient } from '@/types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CheckCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function LabResultsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<LabRequest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<LabRequest | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [findings, setFindings] = useState('');
  const [interpretation, setInterpretation] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [allRequests, allPatients] = await Promise.all([
        getAllLabRequests(),
        getAllPatients(),
      ]);
      setRequests(allRequests.filter(r => r.status === 'in-progress'));
      setPatients(allPatients);
    } catch (error) {
      toast.error('Failed to load data');
    }
  }

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown';
  };

  const handleAddResult = async () => {
    if (!selectedRequest || !findings.trim()) {
      toast.error('Please enter the findings');
      return;
    }

    try {
      await addLabResult(selectedRequest.id, {
        performedBy: user!.id,
        findings,
        values: {},
        normalRanges: {},
        interpretation,
      }, user!.id);

      toast.success('Lab result saved');
      setIsDialogOpen(false);
      setFindings('');
      setInterpretation('');
      setSelectedRequest(null);
      loadData();
    } catch (error) {
      toast.error('Failed to save result');
    }
  };

  return (
    <DashboardLayout title="Enter Lab Results" subtitle="Record results for in-progress tests">
      <DataCard title="Tests In Progress">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Test</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No tests in progress</TableCell></TableRow>
            ) : (
              requests.map(req => (
                <TableRow key={req.id}>
                  <TableCell>{format(new Date(req.requestedAt), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{getPatientName(req.patientId)}</TableCell>
                  <TableCell>{req.testType}</TableCell>
                  <TableCell>
                    <Button size="sm" onClick={() => { setSelectedRequest(req); setIsDialogOpen(true); }}>
                      <FileText className="h-4 w-4 mr-1" />Enter Result
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DataCard>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Lab Result</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedRequest && (
              <div className="p-3 bg-muted rounded-lg text-sm">
                <p><strong>Test:</strong> {selectedRequest.testType}</p>
                <p><strong>Patient:</strong> {getPatientName(selectedRequest.patientId)}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Findings *</Label>
              <Textarea value={findings} onChange={(e) => setFindings(e.target.value)} rows={4} placeholder="Enter test findings..." />
            </div>
            <div className="space-y-2">
              <Label>Interpretation</Label>
              <Textarea value={interpretation} onChange={(e) => setInterpretation(e.target.value)} rows={2} placeholder="Clinical interpretation..." />
            </div>
            <Button className="w-full" onClick={handleAddResult}>
              <CheckCircle className="h-4 w-4 mr-2" />Save Result
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
