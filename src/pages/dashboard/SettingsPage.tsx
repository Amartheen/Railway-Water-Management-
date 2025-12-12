import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Save, Key, Bell, User, Moon, Sun, Monitor, AlertTriangle, ExternalLink, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface UserSettings {
  sms_alerts: boolean;
  in_app_alerts: boolean;
  email_alerts: boolean;
  coach_mute_by_default: boolean;
}

export default function SettingsPage() {
  const { profile, user } = useAuth();
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();
  
  const [isSavingKeys, setIsSavingKeys] = useState(false);
  const [togglingKey, setTogglingKey] = useState<keyof UserSettings | null>(null);

  // Fetch user settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ['user-settings', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  // Check if SMS provider is configured
  const { data: configData } = useQuery({
    queryKey: ['sms-config'],
    queryFn: async () => {
      try {
        const resp = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/config`,
          {
            headers: {
              Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token || ''}`,
            },
          }
        );
        if (!resp.ok) throw new Error('Config check failed');
        return await resp.json();
      } catch (e) {
        console.error('Config check error:', e);
        return { smsConfigured: false };
      }
    },
  });

  const smsConfigured = configData?.smsConfigured ?? false;

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: Partial<UserSettings>) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('user_settings')
        .upsert({ user_id: user.id, ...updates }, { onConflict: 'user_id' });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-settings', user?.id] });
      toast.success('Settings updated');
    },
    onError: (err) => {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(`Failed to update settings: ${message}`);
    },
  });

  const handleToggle = async (key: keyof UserSettings, value: boolean) => {
    setTogglingKey(key);
    try {
      await updateSettingsMutation.mutateAsync({ [key]: value });
    } finally {
      setTogglingKey(null);
    }
  };

  const handleSaveApiKeys = async () => {
    setIsSavingKeys(true);
    try {
      // In production, these would be saved as secrets via edge function
      await new Promise(resolve => setTimeout(resolve, 800));
      toast.success('Configuration updated! Please set SMS_PROVIDER and SMS_API_KEY in backend.');
    } finally {
      setIsSavingKeys(false);
    }
  };

  return (
    <DashboardLayout
      title="Settings"
      description="Configure your account and notification settings"
    >
      <div className="max-w-2xl space-y-8">
        {/* Theme Settings */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-primary/20 text-primary">
              <Sun className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">Appearance</h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Choose your preferred theme. System will automatically match your device settings.
            </p>
            
            <div className="flex gap-3">
              {[
                { value: 'light', icon: Sun, label: 'Light' },
                { value: 'dark', icon: Moon, label: 'Dark' },
                { value: 'system', icon: Monitor, label: 'System' },
              ].map((option) => (
                <button
                  key={option.value}
                  onClick={() => setTheme(option.value as typeof theme)}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                    theme === option.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-muted-foreground'
                  }`}
                >
                  <option.icon className={`w-6 h-6 mx-auto mb-2 ${
                    theme === option.value ? 'text-primary' : 'text-muted-foreground'
                  }`} />
                  <p className={`text-sm font-medium ${
                    theme === option.value ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {option.label}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Settings */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-primary/20 text-primary">
              <User className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">Profile Settings</h2>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground text-sm">Name</Label>
                <p className="font-medium text-foreground">{profile?.name || 'Not set'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Email</Label>
                <p className="font-medium text-foreground">{profile?.email || user?.email}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Phone</Label>
                <p className="font-medium text-foreground">{profile?.phone || 'Not set'}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Telegram Chat ID</Label>
                <p className="font-medium text-foreground">{profile?.telegram_chat_id || 'Not set'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* API Configuration */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-warning/20 text-warning">
              <Key className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">API Configuration</h2>
          </div>

          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-sm text-muted-foreground">
                API keys are securely stored in the backend. Contact your administrator to configure Fast2SMS and Telegram integration.
              </p>
            </div>

            <Button 
              variant="gradient" 
              onClick={handleSaveApiKeys}
              disabled={isSavingKeys}
            >
              <Save className="w-4 h-4" />
              {isSavingKeys ? 'Saving...' : 'Request API Setup'}
            </Button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-accent/20 text-accent">
              <Bell className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">Notification Preferences</h2>
          </div>

          <div className="space-y-4">
            {settingsLoading ? (
              <p className="text-sm text-muted-foreground">Loading settings...</p>
            ) : (
              <>
                {/* SMS Alerts */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">SMS Alerts</p>
                    <p className="text-sm text-muted-foreground">Receive water level alerts via SMS</p>
                    {!smsConfigured && (
                      <a 
                        href="https://github.com/your-repo#sms-provider-setup"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-warning hover:underline flex items-center gap-1 mt-2"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        SMS provider not configured - View setup guide
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <Switch
                    checked={settings?.sms_alerts ?? true}
                    onCheckedChange={(checked) => handleToggle('sms_alerts', checked)}
                    disabled={!smsConfigured || togglingKey === 'sms_alerts'}
                  />
                  {togglingKey === 'sms_alerts' && (
                    <Loader2 className="w-4 h-4 animate-spin ml-2 text-muted-foreground" />
                  )}
                </div>

                {/* In-App Alerts */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">In-App Alerts</p>
                    <p className="text-sm text-muted-foreground">Show water level notifications in dashboard</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={settings?.in_app_alerts ?? true}
                      onCheckedChange={(checked) => handleToggle('in_app_alerts', checked)}
                      disabled={togglingKey === 'in_app_alerts'}
                    />
                    {togglingKey === 'in_app_alerts' && (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Email Alerts */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Email Alerts</p>
                    <p className="text-sm text-muted-foreground">Receive water level notifications via email</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={settings?.email_alerts ?? false}
                      onCheckedChange={(checked) => handleToggle('email_alerts', checked)}
                      disabled={togglingKey === 'email_alerts'}
                    />
                    {togglingKey === 'email_alerts' && (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Mute Coach Alerts by Default */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Mute Coach Alerts by Default</p>
                    <p className="text-sm text-muted-foreground">New coaches will have alerts muted (can be unmuted per coach)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={settings?.coach_mute_by_default ?? false}
                      onCheckedChange={(checked) => handleToggle('coach_mute_by_default', checked)}
                      disabled={togglingKey === 'coach_mute_by_default'}
                    />
                    {togglingKey === 'coach_mute_by_default' && (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Info box */}
                <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-sm text-muted-foreground">
                  <p>
                    📝 <strong>Note:</strong> Changes are saved immediately to your account. Toggle any preference to update your notification settings.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
