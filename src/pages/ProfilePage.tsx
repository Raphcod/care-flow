import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, Mail, Phone, Building2, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    department: user?.department || '',
  });

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const roleLabel = user?.role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <DashboardLayout title="My Profile" subtitle="View and manage your profile information">
      <div className="max-w-2xl">
        <DataCard title="Profile Information">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-2xl font-bold text-primary">{user?.firstName[0]}{user?.lastName[0]}</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold">{user?.firstName} {user?.lastName}</h2>
                <p className="text-muted-foreground">{roleLabel}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><User className="h-4 w-4" />First Name</Label>
                {isEditing ? (
                  <Input value={formData.firstName} onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))} />
                ) : (
                  <p className="p-2 bg-muted rounded">{user?.firstName}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><User className="h-4 w-4" />Last Name</Label>
                {isEditing ? (
                  <Input value={formData.lastName} onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))} />
                ) : (
                  <p className="p-2 bg-muted rounded">{user?.lastName}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Mail className="h-4 w-4" />Email</Label>
                <p className="p-2 bg-muted rounded">{user?.email}</p>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Phone className="h-4 w-4" />Phone</Label>
                {isEditing ? (
                  <Input value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} />
                ) : (
                  <p className="p-2 bg-muted rounded">{user?.phone || '-'}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><Building2 className="h-4 w-4" />Department</Label>
                {isEditing ? (
                  <Input value={formData.department} onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))} />
                ) : (
                  <p className="p-2 bg-muted rounded">{user?.department || '-'}</p>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <Button onClick={handleSave}><Save className="h-4 w-4 mr-2" />Save Changes</Button>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
              )}
            </div>
          </div>
        </DataCard>
      </div>
    </DashboardLayout>
  );
}
