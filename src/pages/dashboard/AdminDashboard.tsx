import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { TrainCard } from '@/components/dashboard/TrainCard';
import { CoachWaterCard } from '@/components/dashboard/CoachWaterCard';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { mockDashboardStats, mockNotifications } from '@/data/mockData';
import { 
  TrainFront, 
  Building2, 
  Users, 
  Bell, 
  Clock,
  AlertTriangle,
  Droplets
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [updatingMute, setUpdatingMute] = useState<string | null>(null);

  // Fetch trains from Supabase
  const { data: trains = [] } = useQuery({
    queryKey: ['trains'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trains')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(4);
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch coaches with critical or low water levels
  const { data: criticalCoaches = [], isLoading: coachesLoading } = useQuery({
    queryKey: ['critical-coaches'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coaches')
        .select('*')
        .order('water_level', { ascending: true })
        .limit(6);
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 5000, // Poll every 5 seconds
  });

  // Fetch active alerts
  const { data: alerts = [] } = useQuery({
    queryKey: ['dashboard-alerts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .eq('is_acknowledged', false)
        .order('created_at', { ascending: false })
        .limit(3);
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 5000,
  });

  const handleToggleMute = async (coachId: string, currentMute: boolean) => {
    setUpdatingMute(coachId);
    try {
      const { error } = await supabase
        .from('coaches')
        .update({ mute_alerts: !currentMute })
        .eq('id', coachId);
      
      if (error) throw error;
      
      queryClient.invalidateQueries({ queryKey: ['critical-coaches'] });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Failed to update mute status:', message);
    } finally {
      setUpdatingMute(null);
    }
  };

  // Calculate stats
  const totalTrains = trains.length;
  const activeTrains = trains.filter(t => t.status === 'on_time').length;
  const delayedTrains = trains.filter(t => t.status === 'delayed').length;
  const criticalCoachCount = criticalCoaches.filter(c => (c.water_level ?? 0) <= (c.critical_threshold ?? 10)).length;
  const lowCoachCount = criticalCoaches.filter(c => (c.water_level ?? 0) <= (c.low_threshold ?? 20) && (c.water_level ?? 0) > (c.critical_threshold ?? 10)).length;
  return (
    <DashboardLayout
      title="Admin Dashboard"
      description="Overview of railway operations and system status"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Total Trains"
          value={totalTrains}
          icon={<TrainFront className="w-6 h-6" />}
          variant="primary"
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Active Trains"
          value={activeTrains}
          icon={<Clock className="w-6 h-6" />}
          variant="success"
        />
        <StatsCard
          title="Critical Coaches"
          value={criticalCoachCount}
          icon={<AlertTriangle className="w-6 h-6" />}
          variant="destructive"
        />
        <StatsCard
          title="Low Water Level"
          value={lowCoachCount}
          icon={<Droplets className="w-6 h-6" />}
          variant="warning"
        />
      </div>

      {/* Active Alerts Alert */}
      {alerts.length > 0 && (
        <div className="mb-8 p-4 rounded-lg border border-destructive/50 bg-destructive/10">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <h3 className="font-semibold text-destructive">{alerts.length} Active Water Level Alert{alerts.length !== 1 ? 's' : ''}</h3>
          </div>
          <div className="text-sm text-muted-foreground">
            {alerts.map(alert => (
              <div key={alert.id} className="py-1">
                Coach {alert.coach_id?.slice(0, 8)} · {alert.alert_type} · {alert.water_level}% water level
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Trains */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Trains</h2>
            <Link to="/dashboard/admin/trains">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </div>
          <div className="space-y-3">
            {trains.slice(0, 4).map((train) => (
              <TrainCard 
                key={train.id} 
                train={{
                  id: train.id,
                  trainNumber: train.train_number || '',
                  trainName: train.train_name || '',
                  status: (train.status as any) || 'on_time',
                  currentStation: train.current_station || '',
                  nextStation: train.next_station || '',
                  departureTime: train.departure_time || '',
                  arrivalTime: train.arrival_time || '',
                  delay: train.delay || 0,
                }} 
              />
            ))}
          </div>
        </div>

        {/* Critical Coaches Water Status */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Water Level Status</h2>
            <Link to="/dashboard/coaches">
              <Button variant="ghost" size="sm">View All Coaches</Button>
            </Link>
          </div>
          {coachesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-32 rounded-lg" />
              ))}
            </div>
          ) : criticalCoaches.length === 0 ? (
            <div className="p-4 rounded-lg border border-dashed border-border bg-card/50 text-center text-muted-foreground">
              No coaches available
            </div>
          ) : (
            <div className="space-y-3">
              {criticalCoaches.slice(0, 3).map(coach => (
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
        </div>
      </div>

      {/* Recent Notifications */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Notifications</h2>
          <Link to="/dashboard/admin/notifications">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </div>
        <div className="space-y-3">
          {mockNotifications.map((notification) => (
            <NotificationCard key={notification.id} notification={notification} />
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 p-6 rounded-xl border border-border bg-card">
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard/admin/send">
            <Button variant="gradient">
              <Bell className="w-4 h-4" />
              Send Notification
            </Button>
          </Link>
          <Link to="/dashboard/admin/trains">
            <Button variant="outline">
              <TrainFront className="w-4 h-4" />
              Manage Trains
            </Button>
          </Link>
          <Link to="/dashboard/admin/stations">
            <Button variant="outline">
              <Building2 className="w-4 h-4" />
              Manage Stations
            </Button>
          </Link>
          <Link to="/dashboard/admin/users">
            <Button variant="outline">
              <Users className="w-4 h-4" />
              Manage Users
            </Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
