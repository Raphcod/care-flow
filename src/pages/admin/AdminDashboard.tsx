import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard, DataCard, QuickAction } from '@/components/shared/DashboardCards';
import { useAuth } from '@/contexts/AuthContext';
import { getAllUsers } from '@/services/authService';
import { getAllPatients } from '@/services/patientService';
import { getAllAppointments } from '@/services/appointmentService';
import { Users, UserPlus, Calendar, Activity, Settings, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ users: 0, patients: 0, appointments: 0 });

  useEffect(() => {
    async function loadStats() {
      const [users, patients, appointments] = await Promise.all([
        getAllUsers(),
        getAllPatients(),
        getAllAppointments(),
      ]);
      setStats({
        users: users.length,
        patients: patients.length,
        appointments: appointments.filter(a => a.status === 'scheduled').length,
      });
    }
    loadStats();
  }, []);

  return (
    <DashboardLayout 
      title="Admin Dashboard" 
      subtitle={`Welcome back, ${user?.firstName}`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Staff" value={stats.users} icon={Users} variant="primary" />
        <StatCard title="Registered Patients" value={stats.patients} icon={UserPlus} variant="success" />
        <StatCard title="Pending Appointments" value={stats.appointments} icon={Calendar} variant="warning" />
        <StatCard title="System Status" value="Online" icon={Activity} variant="default" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DataCard title="Quick Actions">
          <div className="space-y-3">
            <QuickAction label="User Management" description="Add or manage staff accounts" icon={Users} onClick={() => navigate('/admin/users')} variant="primary" />
            <QuickAction label="System Configuration" description="Configure system settings" icon={Settings} onClick={() => navigate('/admin/config')} />
            <QuickAction label="View Reports" description="Generate operational reports" icon={FileText} onClick={() => navigate('/admin/reports')} />
          </div>
        </DataCard>
        <DataCard title="Recent Activity">
          <p className="text-muted-foreground text-sm">System activity logs will appear here.</p>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
