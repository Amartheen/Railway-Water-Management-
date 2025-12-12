import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { mockStations } from '@/data/mockData';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Plus, Building2, TrainFront, Users } from 'lucide-react';
import { useState } from 'react';

export default function StationsPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStations = mockStations.filter(station =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    station.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout
      title="Stations Management"
      description="View and manage all railway stations"
    >
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search stations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="gradient">
          <Plus className="w-4 h-4" />
          Add Station
        </Button>
      </div>

      {/* Stations Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStations.map((station) => (
          <div
            key={station.id}
            className="p-5 rounded-xl border border-border bg-card hover:shadow-card hover:border-primary/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">{station.name}</h3>
                <p className="text-sm font-mono text-primary">{station.code}</p>
              </div>
              <div className="p-2 rounded-lg bg-secondary">
                <Building2 className="w-5 h-5 text-muted-foreground" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <TrainFront className="w-4 h-4" />
                <span>{station.activeTrains} active trains</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4" />
                <span>{station.totalPlatforms} platforms</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredStations.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No stations found</p>
        </div>
      )}
    </DashboardLayout>
  );
}
