import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { CoachWaterCard } from '@/components/dashboard/CoachWaterCard';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { mockTrains } from '@/data/mockData';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  TrainFront, 
  Clock,
  MapPin,
  Fuel
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';

export default function LocoPilotDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [updatingMute, setUpdatingMute] = useState<string | null>(null);
  
  // Get assigned train
  const assignedTrain = mockTrains.find(t => t.locoPilotId === user?.id) || mockTrains[0];

  // Fetch coaches for assigned train with real data
  const { data: coaches = [], isLoading: coachesLoading } = useQuery({
    queryKey: ['coaches', assignedTrain.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coaches')
        .select('*')
        .eq('train_id', assignedTrain.id)
        .order('coach_number');
      
      if (error) {
        console.error('Error fetching coaches:', error);
        return [];
      }
      return data || [];
    },
  });

  const handleToggleMute = async (coachId: string, currentMute: boolean) => {
    setUpdatingMute(coachId);
    try {
      const { error } = await supabase
        .from('coaches')
        .update({ mute_alerts: !currentMute })
        .eq('id', coachId);
      
      if (error) throw error;
      
      queryClient.invalidateQueries({ queryKey: ['coaches', assignedTrain.id] });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error('Failed to update mute status:', message);
    } finally {
      setUpdatingMute(null);
    }
  };

  const statusStyles = {
    on_time: { bg: 'bg-success/10', text: 'text-success', label: 'On Time' },
    delayed: { bg: 'bg-warning/10', text: 'text-warning', label: 'Delayed' },
    cancelled: { bg: 'bg-destructive/10', text: 'text-destructive', label: 'Cancelled' },
    departed: { bg: 'bg-primary/10', text: 'text-primary', label: 'Departed' },
    arrived: { bg: 'bg-accent/10', text: 'text-accent', label: 'Arrived' },
  };

  const status = statusStyles[assignedTrain.status];

  return (
    <DashboardLayout
      title="Loco Pilot Dashboard"
      description="Monitor your assigned train and send updates"
    >
      {/* Current Train Info */}
      <div className="p-6 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 mb-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Currently Operating</p>
            <h2 className="text-2xl font-bold text-foreground">{assignedTrain.trainName}</h2>
            <p className="text-lg font-mono text-primary">{assignedTrain.trainNumber}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${status.bg} ${status.text}`}>
            {status.label}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-background/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <MapPin className="w-4 h-4" />
              <span className="text-xs">Current Station</span>
            </div>
            <p className="font-semibold text-foreground">{assignedTrain.currentStation}</p>
          </div>
          <div className="p-4 rounded-xl bg-background/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <MapPin className="w-4 h-4" />
              <span className="text-xs">Next Station</span>
            </div>
            <p className="font-semibold text-foreground">{assignedTrain.nextStation}</p>
          </div>
          <div className="p-4 rounded-xl bg-background/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs">Departure</span>
            </div>
            <p className="font-semibold text-foreground">{assignedTrain.departureTime}</p>
          </div>
          <div className="p-4 rounded-xl bg-background/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs">Expected Arrival</span>
            </div>
            <p className="font-semibold text-foreground">{assignedTrain.arrivalTime}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Active Coaches"
          value={coaches.length.toString()}
          icon={<TrainFront className="w-6 h-6" />}
          variant="primary"
        />
        <StatsCard
          title="Water Status"
          value={coaches.filter(c => (c.water_level ?? 0) > (c.critical_threshold ?? 10)).length + ' OK'}
          icon={<MapPin className="w-6 h-6" />}
          variant="success"
        />
        <StatsCard
          title="Low Alerts"
          value={coaches.filter(c => (c.water_level ?? 0) <= (c.low_threshold ?? 20) && (c.water_level ?? 0) > (c.critical_threshold ?? 10)).length.toString()}
          icon={<Clock className="w-6 h-6" />}
          variant="warning"
        />
        <StatsCard
          title="Critical"
          value={coaches.filter(c => (c.water_level ?? 0) <= (c.critical_threshold ?? 10)).length.toString()}
          icon={<Fuel className="w-6 h-6" />}
          variant="destructive"
        />
      </div>

      {/* Coach Water Monitoring */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Coach Water Status</h2>
            <p className="text-sm text-muted-foreground">Real-time water level monitoring</p>
          </div>
          <Link to="/dashboard/coaches">
            <Button variant="outline" size="sm">View All Coaches</Button>
          </Link>
        </div>

        {coachesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : coaches.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-border bg-card/50 text-center">
            <p className="text-muted-foreground">No coaches assigned to this train</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coaches.map(coach => (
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Distance Covered"
          value="245 km"
          icon={<MapPin className="w-6 h-6" />}
          variant="primary"
        />
        <StatsCard
          title="Avg Speed"
          value="82 km/h"
          icon={<TrainFront className="w-6 h-6" />}
          variant="success"
        />
        <StatsCard
          title="Time on Track"
          value="3h 45m"
          icon={<Clock className="w-6 h-6" />}
          variant="default"
        />
        <StatsCard
          title="Fuel Status"
          value="78%"
          icon={<Fuel className="w-6 h-6" />}
          variant="warning"
        />
      </div>

      {/* Quick Actions */}
      <div className="p-6 rounded-xl border border-border bg-card">
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard/loco-pilot/send">
            <Button variant="gradient">
              Send Status Update
            </Button>
          </Link>
          <Link to="/dashboard/loco-pilot/train">
            <Button variant="outline">
              <TrainFront className="w-4 h-4" />
              View Train Details
            </Button>
          </Link>
          <Link to="/dashboard/loco-pilot/messages">
            <Button variant="outline">
              View Messages
            </Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
