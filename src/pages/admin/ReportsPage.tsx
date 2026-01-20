import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard, StatCard } from '@/components/shared/DashboardCards';
import { getAllPatients } from '@/services/patientService';
import { getAllAppointments } from '@/services/appointmentService';
import { getAllBills } from '@/services/billingService';
import { getAllUsers } from '@/services/authService';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  Download,
  FileText,
  PieChart,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

export default function ReportsPage() {
  const [reportPeriod, setReportPeriod] = useState('month');
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    completedAppointments: 0,
    totalRevenue: 0,
    totalStaff: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const [patients, appointments, bills, users] = await Promise.all([
        getAllPatients(),
        getAllAppointments(),
        getAllBills(),
        getAllUsers(),
      ]);

      const completedAppointments = appointments.filter(a => a.status === 'completed').length;
      const totalRevenue = bills
        .filter(b => b.status === 'paid')
        .reduce((sum, b) => sum + b.total, 0);

      setStats({
        totalPatients: patients.length,
        totalAppointments: appointments.length,
        completedAppointments,
        totalRevenue,
        totalStaff: users.length,
      });
    } catch (error) {
      toast.error('Failed to load report data');
    }
  }

  const handleExport = (type: string) => {
    toast.success(`${type} report exported successfully`);
  };

  return (
    <DashboardLayout title="Reports" subtitle="Generate and view operational reports">
      <div className="space-y-6">
        {/* Period Selector */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Report Period:</span>
            <Select value={reportPeriod} onValueChange={setReportPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" onClick={() => handleExport('Summary')}>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title="Total Patients" 
            value={stats.totalPatients} 
            icon={Users} 
            variant="primary" 
          />
          <StatCard 
            title="Appointments" 
            value={stats.totalAppointments} 
            icon={Calendar} 
            variant="success" 
          />
          <StatCard 
            title="Completed Visits" 
            value={stats.completedAppointments} 
            icon={TrendingUp} 
            variant="warning" 
          />
          <StatCard 
            title="Revenue" 
            value={`$${stats.totalRevenue.toLocaleString()}`} 
            icon={DollarSign} 
          />
        </div>

        {/* Report Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DataCard title="Appointment Analysis">
            <div className="space-y-4">
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <PieChart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-sm">
                    Appointment distribution visualization
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-primary">{stats.completedAppointments}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-warning">
                    {stats.totalAppointments - stats.completedAppointments}
                  </p>
                  <p className="text-sm text-muted-foreground">Pending/Scheduled</p>
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => handleExport('Appointments')}>
                <FileText className="h-4 w-4 mr-2" />
                Export Appointment Report
              </Button>
            </div>
          </DataCard>

          <DataCard title="Revenue Overview">
            <div className="space-y-4">
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <BarChart3 className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-sm">
                    Revenue trend visualization
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold text-success">
                    ${stats.totalRevenue.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                </div>
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-2xl font-bold">{stats.totalStaff}</p>
                  <p className="text-sm text-muted-foreground">Staff Members</p>
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={() => handleExport('Financial')}>
                <FileText className="h-4 w-4 mr-2" />
                Export Financial Report
              </Button>
            </div>
          </DataCard>
        </div>

        {/* Quick Reports */}
        <DataCard title="Quick Reports">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col gap-2"
              onClick={() => handleExport('Daily')}
            >
              <FileText className="h-6 w-6" />
              <span>Daily Summary</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col gap-2"
              onClick={() => handleExport('Staff')}
            >
              <Users className="h-6 w-6" />
              <span>Staff Report</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col gap-2"
              onClick={() => handleExport('Patient')}
            >
              <TrendingUp className="h-6 w-6" />
              <span>Patient Statistics</span>
            </Button>
          </div>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
