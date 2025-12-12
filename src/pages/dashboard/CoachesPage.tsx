import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { CoachWaterCard } from '@/components/dashboard/CoachWaterCard';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Droplets, Check } from 'lucide-react';
import { useState } from 'react';

export default function CoachesPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'critical' | 'low' | 'ok'>('all');
  const [updatingMute, setUpdatingMute] = useState<string | null>(null);

  // Fetch all coaches from all trains (or user's assigned trains)
  const { data: coaches = [], isLoading } = useQuery({
    queryKey: ['all-coaches'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coaches')
        .select(`
          *,
          trains(id, train_number, train_name)
        `)
        .order('coach_number');
      
      if (error) {
        console.error('Error fetching coaches:', error);
        return [];
      }
      return data || [];
    },
  });

  // Fetch active alerts
  const { data: alerts = [] } = useQuery({
    queryKey: ['active-alerts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .eq('is_acknowledged', false)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching alerts:', error);
        return [];
      }
      return data || [];
    },
    refetchInterval: 5000, // Poll every 5 seconds
  });

  const handleToggleMute = async (coachId: string, currentMute: boolean) => {
    setUpdatingMute(coachId);
    try {
      const { error } = await supabase
        .from('coaches')
        .update({ mute_alerts: !currentMute })
        .eq('id', coachId);
      
      if (error) throw error;
      
      queryClient.invalidateQueries({ queryKey: ['all-coaches'] });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Failed to update mute status:', message);
    } finally {
      setUpdatingMute(null);
    }
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      const { error } = await supabase
        .from('alerts')
        .update({ is_acknowledged: true })
        .eq('id', alertId);
      
      if (error) throw error;
      
      queryClient.invalidateQueries({ queryKey: ['active-alerts'] });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Failed to acknowledge alert:', message);
    }
  };

  // Filter coaches
  const filteredCoaches = coaches.filter(coach => {
    const matchesSearch = coach.coach_number.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'critical') return matchesSearch && (coach.water_level ?? 0) <= (coach.critical_threshold ?? 10);
    if (filterStatus === 'low') return matchesSearch && (coach.water_level ?? 0) <= (coach.low_threshold ?? 20) && (coach.water_level ?? 0) > (coach.critical_threshold ?? 10);
    if (filterStatus === 'ok') return matchesSearch && (coach.water_level ?? 0) > (coach.low_threshold ?? 20);
    
    return matchesSearch;
  });

  const criticalCount = coaches.filter(c => (c.water_level ?? 0) <= (c.critical_threshold ?? 10)).length;
  const lowCount = coaches.filter(c => (c.water_level ?? 0) <= (c.low_threshold ?? 20) && (c.water_level ?? 0) > (c.critical_threshold ?? 10)).length;
  const okCount = coaches.filter(c => (c.water_level ?? 0) > (c.low_threshold ?? 20)).length;

  return (
    <DashboardLayout
      title="Coach Water Monitoring"
      description="Monitor water levels across all coaches in real-time"
    >
      {/* Active Alerts */}
      {alerts.length > 0 && (
        <div className="mb-6 p-4 rounded-lg border border-destructive/50 bg-destructive/10">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-destructive mb-2">{alerts.length} Active Alert{alerts.length !== 1 ? 's' : ''}</h3>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {alerts.map(alert => (
                  <div key={alert.id} className="flex items-center justify-between text-sm">
                    <span>
                      <strong>Coach:</strong> {alert.coach_id?.slice(0, 8)} · 
                      <strong> Type:</strong> {alert.alert_type} · 
                      <strong> Level:</strong> {alert.water_level}%
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleAcknowledgeAlert(alert.id)}
                      className="h-6 px-2 text-xs"
                    >
                      Acknowledge
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Overview */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/10">
          <div className="flex items-center gap-2 mb-1">
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-700 dark:text-green-400">OK</span>
          </div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">{okCount}</div>
          <p className="text-xs text-muted-foreground">All coaches normal</p>
        </div>

        <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/10">
          <div className="flex items-center gap-2 mb-1">
            <Droplets className="w-4 h-4 text-amber-600" />
            <span className="text-sm font-medium text-amber-700 dark:text-amber-400">LOW</span>
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{lowCount}</div>
          <p className="text-xs text-muted-foreground">Water level low</p>
        </div>

        <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span className="text-sm font-medium text-red-700 dark:text-red-400">CRITICAL</span>
          </div>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">{criticalCount}</div>
          <p className="text-xs text-muted-foreground">Immediate action needed</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search coaches by number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <Tabs 
          value={filterStatus} 
          onValueChange={(v) => setFilterStatus(v as 'all' | 'critical' | 'low' | 'ok')}
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All ({coaches.length})</TabsTrigger>
            <TabsTrigger value="ok">OK ({okCount})</TabsTrigger>
            <TabsTrigger value="low">Low ({lowCount})</TabsTrigger>
            <TabsTrigger value="critical">Critical ({criticalCount})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Coaches Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : filteredCoaches.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-border bg-card/50 text-center">
          <Droplets className="w-12 h-12 mx-auto text-muted-foreground mb-3 opacity-50" />
          <p className="text-muted-foreground">No coaches found matching your criteria</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCoaches.map(coach => (
            <CoachWaterCard
              key={coach.id}
              coachId={coach.id}
              coachNumber={coach.coach_number}
              waterLevel={coach.water_level ?? 0}
              lowThreshold={coach.low_threshold ?? 20}
              criticalThreshold={coach.critical_threshold ?? 10}
              muteAlerts={coach.mute_alerts ?? false}
              lastUpdated={coach.last_updated ?? new Date().toISOString()}
              onToggleMute={() => handleToggleMute(coach.id, coach.mute_alerts ?? false)}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
