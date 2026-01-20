import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard, StatCard } from '@/components/shared/DashboardCards';
import { getAllBills, createBill, processPayment, createBillItem, calculateBillTotal } from '@/services/billingService';
import { getAllPatients } from '@/services/patientService';
import { useAuth } from '@/contexts/AuthContext';
import { Bill, Patient, BillItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Receipt, DollarSign, Plus, CreditCard, Clock, CheckCircle, X } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  partial: 'bg-blue-100 text-blue-800',
  paid: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function BillingPage() {
  const { user } = useAuth();
  const [bills, setBills] = useState<Bill[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const [newBill, setNewBill] = useState({
    patientId: '',
    items: [] as BillItem[],
    discount: 0,
  });

  const [newItem, setNewItem] = useState({
    description: '',
    category: 'consultation' as BillItem['category'],
    quantity: 1,
    unitPrice: 0,
  });

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [allBills, allPatients] = await Promise.all([
        getAllBills(),
        getAllPatients(),
      ]);
      setBills(allBills.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
      setPatients(allPatients);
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

  const addItemToBill = () => {
    if (!newItem.description || newItem.unitPrice <= 0) {
      toast.error('Please fill in item details');
      return;
    }

    const item = createBillItem(
      newItem.description,
      newItem.category,
      newItem.quantity,
      newItem.unitPrice
    );

    setNewBill(prev => ({
      ...prev,
      items: [...prev.items, item],
    }));

    setNewItem({
      description: '',
      category: 'consultation',
      quantity: 1,
      unitPrice: 0,
    });
  };

  const removeItemFromBill = (itemId: string) => {
    setNewBill(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId),
    }));
  };

  const handleCreateBill = async () => {
    if (!newBill.patientId || newBill.items.length === 0) {
      toast.error('Please select a patient and add at least one item');
      return;
    }

    try {
      const { subtotal, tax, total } = calculateBillTotal(newBill.items);
      
      await createBill({
        patientId: newBill.patientId,
        items: newBill.items,
        subtotal,
        tax,
        discount: newBill.discount,
        total: total - newBill.discount,
        createdBy: user!.id,
      }, user!.id);

      toast.success('Bill created successfully');
      setIsCreateDialogOpen(false);
      setNewBill({ patientId: '', items: [], discount: 0 });
      loadData();
    } catch (error) {
      toast.error('Failed to create bill');
    }
  };

  const handleProcessPayment = async () => {
    if (!selectedBill || !paymentAmount || Number(paymentAmount) <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }

    try {
      await processPayment(selectedBill.id, Number(paymentAmount), paymentMethod, user!.id);
      toast.success('Payment processed successfully');
      setIsPaymentDialogOpen(false);
      setSelectedBill(null);
      setPaymentAmount('');
      loadData();
    } catch (error) {
      toast.error('Failed to process payment');
    }
  };

  const billTotals = calculateBillTotal(newBill.items);

  const stats = {
    pending: bills.filter(b => b.status === 'pending').length,
    totalPending: bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.total, 0),
    paidToday: bills.filter(b => b.status === 'paid' && b.paidAt?.startsWith(format(new Date(), 'yyyy-MM-dd'))).reduce((sum, b) => sum + b.total, 0),
  };

  return (
    <DashboardLayout title="Billing" subtitle="Manage patient bills and payments">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Pending Bills" value={stats.pending} icon={Clock} variant="warning" />
          <StatCard title="Pending Amount" value={`$${stats.totalPending.toLocaleString()}`} icon={Receipt} variant="primary" />
          <StatCard title="Collected Today" value={`$${stats.paidToday.toLocaleString()}`} icon={DollarSign} variant="success" />
        </div>

        {/* Actions */}
        <div className="flex justify-end">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Bill
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Bill</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Patient *</Label>
                  <Select 
                    value={newBill.patientId} 
                    onValueChange={(v) => setNewBill(prev => ({ ...prev, patientId: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map(patient => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.firstName} {patient.lastName} ({patient.mrn})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Add Item Form */}
                <div className="border rounded-lg p-4 space-y-4">
                  <h4 className="font-medium">Add Item</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Input
                        value={newItem.description}
                        onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Item description"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select 
                        value={newItem.category} 
                        onValueChange={(v: any) => setNewItem(prev => ({ ...prev, category: v }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="consultation">Consultation</SelectItem>
                          <SelectItem value="procedure">Procedure</SelectItem>
                          <SelectItem value="lab">Lab Test</SelectItem>
                          <SelectItem value="medication">Medication</SelectItem>
                          <SelectItem value="room">Room</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={newItem.quantity}
                        onChange={(e) => setNewItem(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Unit Price ($)</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={newItem.unitPrice}
                        onChange={(e) => setNewItem(prev => ({ ...prev, unitPrice: Number(e.target.value) }))}
                      />
                    </div>
                  </div>
                  <Button type="button" variant="outline" onClick={addItemToBill}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </div>

                {/* Items List */}
                {newBill.items.length > 0 && (
                  <div className="border rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Description</TableHead>
                          <TableHead>Qty</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {newBill.items.map(item => (
                          <TableRow key={item.id}>
                            <TableCell>{item.description}</TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>${item.unitPrice.toFixed(2)}</TableCell>
                            <TableCell>${item.total.toFixed(2)}</TableCell>
                            <TableCell>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => removeItemFromBill(item.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {/* Totals */}
                {newBill.items.length > 0 && (
                  <div className="space-y-2 text-right">
                    <p>Subtotal: <span className="font-medium">${billTotals.subtotal.toFixed(2)}</span></p>
                    <p>Tax (5%): <span className="font-medium">${billTotals.tax.toFixed(2)}</span></p>
                    <div className="flex items-center justify-end gap-2">
                      <Label>Discount:</Label>
                      <Input
                        type="number"
                        min="0"
                        className="w-24"
                        value={newBill.discount}
                        onChange={(e) => setNewBill(prev => ({ ...prev, discount: Number(e.target.value) }))}
                      />
                    </div>
                    <p className="text-lg font-bold">
                      Total: ${(billTotals.total - newBill.discount).toFixed(2)}
                    </p>
                  </div>
                )}

                <Button className="w-full" onClick={handleCreateBill} disabled={newBill.items.length === 0}>
                  Create Bill
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Bills Table */}
        <DataCard title="Recent Bills">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Loading bills...
                    </TableCell>
                  </TableRow>
                ) : bills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No bills found
                    </TableCell>
                  </TableRow>
                ) : (
                  bills.slice(0, 20).map((bill) => (
                    <TableRow key={bill.id}>
                      <TableCell>
                        {format(new Date(bill.createdAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>{getPatientName(bill.patientId)}</TableCell>
                      <TableCell>{bill.items.length} items</TableCell>
                      <TableCell className="font-medium">${bill.total.toFixed(2)}</TableCell>
                      <TableCell className="text-success">${bill.paidAmount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[bill.status]}>
                          {bill.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {bill.status !== 'paid' && bill.status !== 'cancelled' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedBill(bill);
                              setPaymentAmount(String(bill.total - bill.paidAmount));
                              setIsPaymentDialogOpen(true);
                            }}
                          >
                            <CreditCard className="h-4 w-4 mr-1" />
                            Pay
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </DataCard>

        {/* Payment Dialog */}
        <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Process Payment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {selectedBill && (
                <>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Balance Due</p>
                    <p className="text-2xl font-bold">
                      ${(selectedBill.total - selectedBill.paidAmount).toFixed(2)}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Amount ($)</Label>
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="card">Credit/Debit Card</SelectItem>
                        <SelectItem value="insurance">Insurance</SelectItem>
                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full" onClick={handleProcessPayment}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Process Payment
                  </Button>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
