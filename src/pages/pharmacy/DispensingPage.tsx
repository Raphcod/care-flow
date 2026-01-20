import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pill, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

// Mock prescriptions data (in a real app, this would come from the diagnosis/prescription service)
const mockPrescriptions = [
  { id: '1', patientName: 'John Doe', medication: 'Amoxicillin 500mg', dosage: '1 tablet 3x daily', quantity: 21, prescribedBy: 'Dr. Smith', date: '2024-01-20', status: 'pending' },
  { id: '2', patientName: 'Jane Smith', medication: 'Lisinopril 10mg', dosage: '1 tablet daily', quantity: 30, prescribedBy: 'Dr. Johnson', date: '2024-01-20', status: 'pending' },
  { id: '3', patientName: 'Bob Wilson', medication: 'Metformin 500mg', dosage: '1 tablet 2x daily', quantity: 60, prescribedBy: 'Dr. Brown', date: '2024-01-19', status: 'dispensed' },
];

export default function DispensingPage() {
  const handleDispense = (id: string) => {
    toast.success('Medication dispensed successfully');
  };

  const pendingPrescriptions = mockPrescriptions.filter(p => p.status === 'pending');
  const dispensedPrescriptions = mockPrescriptions.filter(p => p.status === 'dispensed');

  return (
    <DashboardLayout title="Medication Dispensing" subtitle="Process and dispense prescriptions">
      <div className="space-y-6">
        <DataCard title={`Pending Prescriptions (${pendingPrescriptions.length})`}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Medication</TableHead>
                <TableHead>Dosage</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Prescribed By</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingPrescriptions.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No pending prescriptions</TableCell></TableRow>
              ) : (
                pendingPrescriptions.map(rx => (
                  <TableRow key={rx.id}>
                    <TableCell className="font-medium">{rx.patientName}</TableCell>
                    <TableCell>{rx.medication}</TableCell>
                    <TableCell>{rx.dosage}</TableCell>
                    <TableCell>{rx.quantity}</TableCell>
                    <TableCell>{rx.prescribedBy}</TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => handleDispense(rx.id)}>
                        <Pill className="h-4 w-4 mr-1" />Dispense
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </DataCard>

        <DataCard title="Recently Dispensed">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Medication</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dispensedPrescriptions.map(rx => (
                <TableRow key={rx.id}>
                  <TableCell>{rx.patientName}</TableCell>
                  <TableCell>{rx.medication}</TableCell>
                  <TableCell>{rx.quantity}</TableCell>
                  <TableCell>{rx.date}</TableCell>
                  <TableCell><Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Dispensed</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
