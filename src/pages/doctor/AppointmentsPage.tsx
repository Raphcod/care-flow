import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { getTodayAppointments, updateAppointment } from '@/services/appointmentService';
import { getAllPatients } from '@/services/patientService';
import { useAuth } from '@/contexts/AuthContext';
import { Appointment, Patient } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, User, Play, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-800',
  'checked-in': 'bg-yellow-100 text-yellow-800',
  'in-progress': 'bg-purple-100 text-purple-800',
  completed: 'bg-green-100 text-green-800',
};

export default function DoctorAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [allAppointments, allPatients] = await Promise.all([
        getTodayAppointments(),
        getAllPatients(),
      ]);
      setAppointments(allAppointments.filter(a => a.doctorId === user?.id));
      setPatients(allPatients);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  }

  const getPatient = (patientId: string) => patients.find(p => p.id === patientId);

  const handleStartConsultation = async (appointmentId: string) => {
    try {
      await updateAppointment(appointmentId, { status: 'in-progress' }, user!.id);
      toast.success('Consultation started');
      loadData();
    } catch (error) {
      toast.error('Failed to start consultation');
    }
  };

  const handleComplete = async (appointmentId: string) => {
    try {
      await updateAppointment(appointmentId, { status: 'completed' }, user!.id);
      toast.success('Consultation completed');
      loadData();
    } catch (error) {
      toast.error('Failed to complete consultation');
    }
  };

  const waitingPatients = appointments.filter(a => a.status === 'checked-in');
  const inProgress = appointments.filter(a => a.status === 'in-progress');
  const completed = appointments.filter(a => a.status === 'completed');

  return (
    <DashboardLayout title="Today's Appointments" subtitle="Manage your patient queue">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Waiting */}
        <DataCard title={`Waiting (${waitingPatients.length})`}>
          <div className="space-y-3">
            {waitingPatients.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No patients waiting</p>
            ) : (
              waitingPatients.map(apt => {
                const patient = getPatient(apt.patientId);
                return (
                  <div key={apt.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{patient?.firstName} {patient?.lastName}</span>
                      </div>
                      <Badge className={statusColors[apt.status]}>{apt.status.replace('-', ' ')}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-3 w-3" /> {apt.time} • {apt.reason}
                    </div>
                    <Button size="sm" className="w-full" onClick={() => handleStartConsultation(apt.id)}>
                      <Play className="h-4 w-4 mr-1" /> Start Consultation
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </DataCard>

        {/* In Progress */}
        <DataCard title={`In Progress (${inProgress.length})`}>
          <div className="space-y-3">
            {inProgress.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No active consultations</p>
            ) : (
              inProgress.map(apt => {
                const patient = getPatient(apt.patientId);
                return (
                  <div key={apt.id} className="p-4 border rounded-lg border-purple-200 bg-purple-50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{patient?.firstName} {patient?.lastName}</span>
                      <Badge className={statusColors[apt.status]}>In Progress</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{apt.reason}</p>
                    <Button size="sm" variant="outline" className="w-full" onClick={() => handleComplete(apt.id)}>
                      <CheckCircle className="h-4 w-4 mr-1" /> Complete
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </DataCard>

        {/* Completed */}
        <DataCard title={`Completed (${completed.length})`}>
          <div className="space-y-3">
            {completed.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No completed appointments</p>
            ) : (
              completed.map(apt => {
                const patient = getPatient(apt.patientId);
                return (
                  <div key={apt.id} className="p-4 border rounded-lg bg-muted/50 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{patient?.firstName} {patient?.lastName}</span>
                      <Badge className={statusColors[apt.status]}>Completed</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{apt.time} • {apt.reason}</p>
                  </div>
                );
              })
            )}
          </div>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
