import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard, DataCard, QuickAction } from '@/components/shared/DashboardCards';
import { useAuth } from '@/contexts/AuthContext';
import { getAppointmentsByDoctor, getTodayAppointments } from '@/services/appointmentService';
import { getAllPatients } from '@/services/patientService';
import { Calendar, Users, Stethoscope, FlaskConical, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Appointment, Patient } from '@/types';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);

  useEffect(() => {
    async function loadData() {
      if (user) {
        const [appointments, allPatients] = await Promise.all([
          getTodayAppointments(),
          getAllPatients(),
        ]);
        setTodayAppointments(appointments.filter(a => a.doctorId === user.id));
        setPatients(allPatients);
      }
    }
    loadData();
  }, [user]);

  const waitingPatients = todayAppointments.filter(a => a.status === 'checked-in').length;
  const completedToday = todayAppointments.filter(a => a.status === 'completed').length;

  return (
    <DashboardLayout title="Doctor Dashboard" subtitle={`Good morning, Dr. ${user?.lastName}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Today's Appointments" value={todayAppointments.length} icon={Calendar} variant="primary" />
        <StatCard title="Patients Waiting" value={waitingPatients} icon={Users} variant="warning" />
        <StatCard title="Completed Today" value={completedToday} icon={Stethoscope} variant="success" />
        <StatCard title="Total Patients" value={patients.length} icon={ClipboardList} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DataCard title="Quick Actions">
          <div className="space-y-3">
            <QuickAction label="View Appointments" description="See today's patient queue" icon={Calendar} onClick={() => navigate('/doctor/appointments')} variant="primary" />
            <QuickAction label="Patient Records" description="Access medical records" icon={ClipboardList} onClick={() => navigate('/doctor/patients')} />
            <QuickAction label="Request Lab Test" description="Order laboratory tests" icon={FlaskConical} onClick={() => navigate('/doctor/lab-requests')} />
          </div>
        </DataCard>
        <DataCard title="Today's Queue">
          {todayAppointments.length > 0 ? (
            <div className="space-y-2">
              {todayAppointments.slice(0, 5).map(apt => {
                const patient = patients.find(p => p.id === apt.patientId);
                return (
                  <div key={apt.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{patient?.firstName} {patient?.lastName}</p>
                      <p className="text-sm text-muted-foreground">{apt.time} - {apt.reason}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${apt.status === 'checked-in' ? 'bg-warning-light text-warning' : 'bg-muted text-muted-foreground'}`}>
                      {apt.status.replace('-', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No appointments scheduled for today.</p>
          )}
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
