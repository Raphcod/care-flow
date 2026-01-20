import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { getAllLabRequests, updateLabRequest } from '@/services/labService';
import { getAllPatients } from '@/services/patientService';
import { getAllUsers } from '@/services/authService';
import { useAuth } from '@/contexts/AuthContext';
import { LabRequest, Patient, User } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Play, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  'in-progress': 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
};

const priorityColors: Record<string, string> = {
  routine: 'bg-gray-100 text-gray-800',
  urgent: 'bg-orange-100 text-orange-800',
  stat: 'bg-red-100 text-red-800',
};

export default function LabRequestsListPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<LabRequest[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [allRequests, allPatients, allUsers] = await Promise.all([
        getAllLabRequests(),
        getAllPatients(),
        getAllUsers(),
      ]);
      setRequests(allRequests.filter(r => r.status !== 'completed'));
      setPatients(allPatients);
      setDoctors(allUsers.filter(u => u.role === 'doctor'));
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

  const getDoctorName = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? `Dr. ${doctor.lastName}` : 'Unknown';
  };

  const handleStartTest = async (requestId: string) => {
    try {
      await updateLabRequest(requestId, { status: 'in-progress' }, user!.id);
      toast.success('Test started');
      loadData();
    } catch (error) {
      toast.error('Failed to update request');
    }
  };

  return (
    <DashboardLayout title="Lab Test Requests" subtitle="View and process pending lab requests">
      <DataCard title="Pending Requests">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Test</TableHead>
              <TableHead>Requested By</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : requests.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No pending requests</TableCell></TableRow>
            ) : (
              requests.map(req => (
                <TableRow key={req.id}>
                  <TableCell>{format(new Date(req.requestedAt), 'MMM d, HH:mm')}</TableCell>
                  <TableCell>{getPatientName(req.patientId)}</TableCell>
                  <TableCell>{req.testType}</TableCell>
                  <TableCell>{getDoctorName(req.requestedBy)}</TableCell>
                  <TableCell><Badge className={priorityColors[req.priority]}>{req.priority}</Badge></TableCell>
                  <TableCell><Badge className={statusColors[req.status]}>{req.status}</Badge></TableCell>
                  <TableCell>
                    {req.status === 'pending' && (
                      <Button size="sm" variant="outline" onClick={() => handleStartTest(req.id)}>
                        <Play className="h-4 w-4 mr-1" />Start
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DataCard>
    </DashboardLayout>
  );
}
