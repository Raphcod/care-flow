import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard, DataCard, QuickAction } from '@/components/shared/DashboardCards';
import { useAuth } from '@/contexts/AuthContext';
import { FlaskConical, Clock, CheckCircle, ClipboardList } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function LabDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <DashboardLayout title="Laboratory Dashboard" subtitle={`Welcome, ${user?.firstName}`}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Pending Tests" value={12} icon={Clock} variant="warning" />
        <StatCard title="In Progress" value={5} icon={FlaskConical} variant="primary" />
        <StatCard title="Completed Today" value={28} icon={CheckCircle} variant="success" />
        <StatCard title="Total Requests" value={45} icon={ClipboardList} />
      </div>
      <DataCard title="Quick Actions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <QuickAction label="View Test Requests" description="See pending lab requests" icon={ClipboardList} onClick={() => navigate('/lab/requests')} variant="primary" />
          <QuickAction label="Enter Results" description="Upload test results" icon={FlaskConical} onClick={() => navigate('/lab/results')} />
        </div>
      </DataCard>
    </DashboardLayout>
  );
}
