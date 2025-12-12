import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { NotificationCard } from '@/components/dashboard/NotificationCard';
import { mockNotifications } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Send, Filter } from 'lucide-react';
import { useState } from 'react';

export default function NotificationsPage() {
  const [filter, setFilter] = useState<string>('all');

  const filteredNotifications = mockNotifications.filter(n => {
    if (filter === 'all') return true;
    return n.status === filter || n.type === filter;
  });

  return (
    <DashboardLayout
      title="Notifications"
      description="View all sent notifications and their status"
    >
      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex gap-2 flex-wrap">
          {['all', 'sent', 'pending', 'failed', 'sms', 'telegram'].map((f) => (
            <Button
              key={f}
              variant={filter === f ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Button>
          ))}
        </div>
        <Link to="/dashboard/admin/send" className="sm:ml-auto">
          <Button variant="gradient">
            <Send className="w-4 h-4" />
            New Notification
          </Button>
        </Link>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.map((notification) => (
          <NotificationCard key={notification.id} notification={notification} />
        ))}
      </div>

      {filteredNotifications.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No notifications found</p>
        </div>
      )}
    </DashboardLayout>
  );
}
