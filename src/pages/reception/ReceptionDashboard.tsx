import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard, DataCard, QuickAction } from '@/components/shared/DashboardCards';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, UserPlus, Receipt, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ReceptionDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <DashboardLayout title="Reception Dashboard" subtitle={`Welcome, ${user?.firstName}`}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Today's Appointments" value={24} icon={Calendar} variant="primary" />
        <StatCard title="Check-ins Today" value={18} icon={Users} variant="success" />
        <StatCard title="New Registrations" value={5} icon={UserPlus} variant="warning" />
        <StatCard title="Pending Bills" value={12} icon={Receipt} />
      </div>
      <DataCard title="Quick Actions">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <QuickAction label="Register Patient" description="New patient registration" icon={UserPlus} onClick={() => navigate('/reception/register')} variant="primary" />
          <QuickAction label="Schedule Appointment" description="Book new appointment" icon={Calendar} onClick={() => navigate('/reception/appointments')} />
          <QuickAction label="Process Billing" description="Create or view bills" icon={Receipt} onClick={() => navigate('/reception/billing')} />
        </div>
      </DataCard>
    </DashboardLayout>
  );
}
