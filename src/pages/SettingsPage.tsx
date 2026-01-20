import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DataCard } from '@/components/shared/DashboardCards';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bell, Moon, Shield, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    darkMode: false,
    notifications: true,
    emailAlerts: true,
    language: 'en',
  });

  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  return (
    <DashboardLayout title="Settings" subtitle="Customize your preferences">
      <div className="max-w-2xl space-y-6">
        <DataCard title="Appearance">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-2"><Moon className="h-4 w-4" />Dark Mode</Label>
                <p className="text-sm text-muted-foreground">Use dark theme for the interface</p>
              </div>
              <Switch checked={settings.darkMode} onCheckedChange={(v) => setSettings(prev => ({ ...prev, darkMode: v }))} />
            </div>
            <div className="space-y-2">
              <Label>Language</Label>
              <Select value={settings.language} onValueChange={(v) => setSettings(prev => ({ ...prev, language: v }))}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="es">Spanish</SelectItem>
                  <SelectItem value="fr">French</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </DataCard>

        <DataCard title="Notifications">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="flex items-center gap-2"><Bell className="h-4 w-4" />Push Notifications</Label>
                <p className="text-sm text-muted-foreground">Receive in-app notifications</p>
              </div>
              <Switch checked={settings.notifications} onCheckedChange={(v) => setSettings(prev => ({ ...prev, notifications: v }))} />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Email Alerts</Label>
                <p className="text-sm text-muted-foreground">Receive important alerts via email</p>
              </div>
              <Switch checked={settings.emailAlerts} onCheckedChange={(v) => setSettings(prev => ({ ...prev, emailAlerts: v }))} />
            </div>
          </div>
        </DataCard>

        <DataCard title="Security">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-sm">Session Security</p>
                <p className="text-sm text-muted-foreground">Your session is secured with JWT authentication and cookie-based persistence</p>
              </div>
            </div>
            <Button variant="outline">Change Password</Button>
          </div>
        </DataCard>

        <Button onClick={handleSave}><Save className="h-4 w-4 mr-2" />Save Settings</Button>
      </div>
    </DashboardLayout>
  );
}
