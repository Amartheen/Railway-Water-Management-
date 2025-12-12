import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { mockUsers } from '@/data/mockData';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Plus, Shield, Building2, TrainFront, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { UserRole } from '@/types';
import { AddUserModal } from '@/components/dashboard/AddUserModal';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const roleIcons: Record<UserRole, React.ReactNode> = {
  admin: <Shield className="w-5 h-5" />,
  station_master: <Building2 className="w-5 h-5" />,
  loco_pilot: <TrainFront className="w-5 h-5" />,
};

const roleLabels: Record<UserRole, string> = {
  admin: 'Administrator',
  station_master: 'Station Master',
  loco_pilot: 'Loco Pilot',
};

const roleColors: Record<UserRole, string> = {
  admin: 'bg-primary/20 text-primary',
  station_master: 'bg-accent/20 text-accent',
  loco_pilot: 'bg-warning/20 text-warning',
};

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const { role: currentUserRole } = useAuth();

  const { data: usersData = [], isLoading, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      // Fetch profiles and user roles, then merge
      const { data: profiles, error: pErr } = await supabase
        .from('profiles')
        .select('id, name, email, phone, created_at');

      if (pErr) throw pErr;

      const { data: roles, error: rErr } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rErr) throw rErr;

      const rolesMap: Record<string, string> = {};
      (roles || []).forEach((r: any) => { rolesMap[r.user_id] = r.role; });

      return (profiles || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        email: p.email,
        phone: p.phone,
        role: (rolesMap[p.id] as UserRole) || 'loco_pilot',
      }));
    },
    staleTime: 30_000,
  });

  const filteredUsers = (usersData.length ? usersData : mockUsers).filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <DashboardLayout
      title="Users Management"
      description="Manage all system users and their roles"
    >
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'admin', 'station_master', 'loco_pilot'].map((role) => (
            <Button
              key={role}
              variant={roleFilter === role ? 'default' : 'outline'}
              size="sm"
              onClick={() => setRoleFilter(role)}
            >
              {role === 'all' ? 'All' : roleLabels[role as UserRole]}
            </Button>
          ))}
        </div>
        <AddUserModal onUserAdded={() => refetch()} />
      </div>

      {/* Users Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className="p-5 rounded-xl border border-border bg-card hover:shadow-card hover:border-primary/30 transition-all duration-300"
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${roleColors[user.role]}`}>
                {roleIcons[user.role]}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground truncate">{user.name}</h3>
                <p className="text-sm text-muted-foreground">{roleLabels[user.role]}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-4 h-4" />
                <span className="truncate">{user.email}</span>
              </div>
              {user.phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <span>{user.phone}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No users found</p>
        </div>
      )}
    </DashboardLayout>
  );
}
