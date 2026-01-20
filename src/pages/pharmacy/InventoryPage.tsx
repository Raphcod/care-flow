import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard, StatCard } from '@/components/shared/DashboardCards';
import { getAllMedications, addMedication, updateMedication, getLowStockMedications } from '@/services/pharmacyService';
import { useAuth } from '@/contexts/AuthContext';
import { Medication } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, AlertTriangle, Plus, Search, Edit2 } from 'lucide-react';
import { toast } from 'sonner';

export default function InventoryPage() {
  const { user } = useAuth();
  const [medications, setMedications] = useState<Medication[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);

  const [newMed, setNewMed] = useState({
    name: '', genericName: '', category: '', dosageForm: '', strength: '',
    manufacturer: '', stockQuantity: 0, reorderLevel: 10, unitPrice: 0,
    expiryDate: '', batchNumber: '', location: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [allMeds, lowStock] = await Promise.all([
        getAllMedications(),
        getLowStockMedications(),
      ]);
      setMedications(allMeds);
      setLowStockCount(lowStock.length);
    } catch (error) {
      toast.error('Failed to load medications');
    }
  }

  const handleAddMedication = async () => {
    if (!newMed.name || !newMed.genericName) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await addMedication({ ...newMed, isActive: true }, user!.id);
      toast.success('Medication added');
      setIsDialogOpen(false);
      setNewMed({ name: '', genericName: '', category: '', dosageForm: '', strength: '', manufacturer: '', stockQuantity: 0, reorderLevel: 10, unitPrice: 0, expiryDate: '', batchNumber: '', location: '' });
      loadData();
    } catch (error) {
      toast.error('Failed to add medication');
    }
  };

  const filteredMedications = medications.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.genericName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout title="Medication Inventory" subtitle="Manage drug stock and inventory">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard title="Total Medications" value={medications.length} icon={Package} variant="primary" />
          <StatCard title="Low Stock Items" value={lowStockCount} icon={AlertTriangle} variant="destructive" />
          <StatCard title="Total Stock Value" value={`$${medications.reduce((sum, m) => sum + (m.stockQuantity * m.unitPrice), 0).toLocaleString()}`} icon={Package} variant="success" />
        </div>

        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search medications..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" />Add Medication</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>Add New Medication</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Name *</Label><Input value={newMed.name} onChange={(e) => setNewMed(prev => ({ ...prev, name: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Generic Name *</Label><Input value={newMed.genericName} onChange={(e) => setNewMed(prev => ({ ...prev, genericName: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Category</Label><Input value={newMed.category} onChange={(e) => setNewMed(prev => ({ ...prev, category: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Dosage Form</Label><Input value={newMed.dosageForm} onChange={(e) => setNewMed(prev => ({ ...prev, dosageForm: e.target.value }))} placeholder="Tablet, Syrup..." /></div>
                  <div className="space-y-2"><Label>Strength</Label><Input value={newMed.strength} onChange={(e) => setNewMed(prev => ({ ...prev, strength: e.target.value }))} placeholder="500mg" /></div>
                  <div className="space-y-2"><Label>Stock Quantity</Label><Input type="number" value={newMed.stockQuantity} onChange={(e) => setNewMed(prev => ({ ...prev, stockQuantity: Number(e.target.value) }))} /></div>
                  <div className="space-y-2"><Label>Reorder Level</Label><Input type="number" value={newMed.reorderLevel} onChange={(e) => setNewMed(prev => ({ ...prev, reorderLevel: Number(e.target.value) }))} /></div>
                  <div className="space-y-2"><Label>Unit Price ($)</Label><Input type="number" step="0.01" value={newMed.unitPrice} onChange={(e) => setNewMed(prev => ({ ...prev, unitPrice: Number(e.target.value) }))} /></div>
                  <div className="space-y-2"><Label>Expiry Date</Label><Input type="date" value={newMed.expiryDate} onChange={(e) => setNewMed(prev => ({ ...prev, expiryDate: e.target.value }))} /></div>
                  <div className="space-y-2"><Label>Batch Number</Label><Input value={newMed.batchNumber} onChange={(e) => setNewMed(prev => ({ ...prev, batchNumber: e.target.value }))} /></div>
                </div>
                <Button className="w-full" onClick={handleAddMedication}>Add Medication</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <DataCard title="Medications">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Generic</TableHead>
                <TableHead>Strength</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMedications.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No medications found</TableCell></TableRow>
              ) : (
                filteredMedications.map(med => (
                  <TableRow key={med.id}>
                    <TableCell className="font-medium">{med.name}</TableCell>
                    <TableCell>{med.genericName}</TableCell>
                    <TableCell>{med.strength}</TableCell>
                    <TableCell>{med.stockQuantity}</TableCell>
                    <TableCell>${med.unitPrice.toFixed(2)}</TableCell>
                    <TableCell>
                      {med.stockQuantity <= med.reorderLevel ? (
                        <Badge variant="destructive">Low Stock</Badge>
                      ) : (
                        <Badge variant="secondary">In Stock</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
