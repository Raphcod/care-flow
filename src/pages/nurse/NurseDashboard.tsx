import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard, DataCard, QuickAction } from '@/components/shared/DashboardCards';
import { useAuth } from '@/contexts/AuthContext';
import { Activity, FileText, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function NurseDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <DashboardLayout title="Nurse Dashboard" subtitle={`Welcome, ${user?.firstName}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Patients to Attend" value={8} icon={Users} variant="primary" />
        <StatCard title="Vitals Recorded Today" value={15} icon={Activity} variant="success" />
        <StatCard title="Pending Notes" value={3} icon={FileText} variant="warning" />
      </div>
      <DataCard title="Quick Actions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <QuickAction label="Record Vitals" description="Enter patient vitals" icon={Activity} onClick={() => navigate('/nurse/vitals')} variant="primary" />
          <QuickAction label="Patient Notes" description="Add or view nursing notes" icon={FileText} onClick={() => navigate('/nurse/notes')} />
        </div>
      </DataCard>
    </DashboardLayout>
  );
}
