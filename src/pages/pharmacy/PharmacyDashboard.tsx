import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StatCard, DataCard, QuickAction } from '@/components/shared/DashboardCards';
import { useAuth } from '@/contexts/AuthContext';
import { Pill, Package, AlertTriangle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PharmacyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <DashboardLayout title="Pharmacy Dashboard" subtitle={`Welcome, ${user?.firstName}`}>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard title="Pending Prescriptions" value={8} icon={Pill} variant="warning" />
        <StatCard title="Dispensed Today" value={32} icon={CheckCircle} variant="success" />
        <StatCard title="Low Stock Items" value={5} icon={AlertTriangle} variant="destructive" />
        <StatCard title="Total Medications" value={156} icon={Package} variant="primary" />
      </div>
      <DataCard title="Quick Actions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <QuickAction label="Dispense Medication" description="Process prescriptions" icon={Pill} onClick={() => navigate('/pharmacy/dispensing')} variant="primary" />
          <QuickAction label="Manage Inventory" description="Update stock levels" icon={Package} onClick={() => navigate('/pharmacy/inventory')} />
        </div>
      </DataCard>
    </DashboardLayout>
  );
}
