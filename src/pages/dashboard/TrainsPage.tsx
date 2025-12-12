import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { TrainCard } from '@/components/dashboard/TrainCard';
import { AddTrainModal } from '@/components/dashboard/AddTrainModal';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Filter } from 'lucide-react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export default function TrainsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch trains from Supabase
  const { data: trains = [], isLoading } = useQuery({
    queryKey: ['trains', refreshKey],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trains')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const filteredTrains = trains.filter(train => {
    const matchesSearch = 
      (train.train_name?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (train.train_number?.toString() || '').includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || (train.status as string) === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleTrainAdded = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <DashboardLayout
      title="Trains Management"
      description="View and manage all trains in the system"
    >
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search trains..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'on_time', 'delayed', 'cancelled'].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ')}
            </Button>
          ))}
        </div>
        <AddTrainModal onTrainAdded={handleTrainAdded} />
      </div>

      {/* Trains Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <p className="text-muted-foreground col-span-full text-center">Loading trains...</p>
        ) : filteredTrains.length > 0 ? (
          filteredTrains.map((train) => (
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
              onClick={() => {}} 
            />
          ))
        ) : (
          <div className="text-center py-12 col-span-full">
            <p className="text-muted-foreground">No trains found matching your criteria</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
