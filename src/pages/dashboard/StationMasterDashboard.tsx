import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { TrainCard } from '@/components/dashboard/TrainCard';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { 
  TrainFront, 
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export default function StationMasterDashboard() {
  const { profile } = useAuth();
  
  const { data: trains = [] } = useQuery({
    queryKey: ['trains'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trains')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const stationName = profile?.station || 'New Delhi';
  
  const stationTrains = trains.filter(
    t => t.current_station === stationName || t.next_station === stationName
  );

  const onTimeCount = trains.filter(t => t.status === 'on_time').length;
  const delayedCount = trains.filter(t => t.status === 'delayed').length;

  return (
    <DashboardLayout
      title={`Station: ${stationName}`}
      description="Monitor train arrivals, departures and station operations"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Today's Trains"
          value={stationTrains.length || trains.length}
          icon={<TrainFront className="w-6 h-6" />}
          variant="primary"
        />
        <StatsCard
          title="On Time"
          value={onTimeCount}
          icon={<CheckCircle className="w-6 h-6" />}
          variant="success"
        />
        <StatsCard
          title="Delayed"
          value={delayedCount}
          icon={<AlertTriangle className="w-6 h-6" />}
          variant="warning"
        />
        <StatsCard
          title="Expected Soon"
          value={Math.min(5, trains.length)}
          icon={<Clock className="w-6 h-6" />}
          variant="default"
        />
      </div>

      {/* Trains Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Station Trains</h2>
          <Link to="/dashboard/station-master/trains">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {trains.slice(0, 4).map((train) => (
            <TrainCard 
              key={train.id} 
              train={{
                id: train.id,
                trainNumber: train.train_number,
                trainName: train.train_name,
                status: train.status as any,
                currentStation: train.current_station || '',
                nextStation: train.next_station || '',
                departureTime: train.departure_time || '',
                arrivalTime: train.arrival_time || '',
                delay: train.delay || 0,
              }} 
            />
          ))}
        </div>
        {trains.length === 0 && (
          <p className="text-center text-muted-foreground py-8">No trains found</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="p-6 rounded-xl border border-border bg-card">
        <h2 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard/station-master/send">
            <Button variant="gradient">
              Send Station Alert
            </Button>
          </Link>
          <Link to="/dashboard/station-master/trains">
            <Button variant="outline">
              <TrainFront className="w-4 h-4" />
              View All Trains
            </Button>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
