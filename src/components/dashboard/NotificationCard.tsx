import { Notification } from '@/types';
import { cn } from '@/lib/utils';
import { MessageSquare, Phone, CheckCircle, Clock, XCircle } from 'lucide-react';

interface NotificationCardProps {
  notification: Notification;
}

const statusStyles = {
  sent: { icon: CheckCircle, text: 'text-success', label: 'Sent' },
  pending: { icon: Clock, text: 'text-warning', label: 'Pending' },
  failed: { icon: XCircle, text: 'text-destructive', label: 'Failed' },
};

const typeIcons = {
  sms: Phone,
  telegram: MessageSquare,
  both: MessageSquare,
};

export function NotificationCard({ notification }: NotificationCardProps) {
  const StatusIcon = statusStyles[notification.status].icon;
  const TypeIcon = typeIcons[notification.type];

  return (
    <div className="p-4 rounded-xl border border-border bg-card">
      <div className="flex items-start gap-4">
        <div className="p-2 rounded-lg bg-secondary">
          <TypeIcon className="w-5 h-5 text-muted-foreground" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium uppercase text-muted-foreground">
              {notification.type === 'both' ? 'SMS & Telegram' : notification.type.toUpperCase()}
            </span>
            <div className={cn("flex items-center gap-1 text-xs", statusStyles[notification.status].text)}>
              <StatusIcon className="w-3 h-3" />
              <span>{statusStyles[notification.status].label}</span>
            </div>
          </div>

          <p className="text-sm text-foreground mb-2 line-clamp-2">{notification.message}</p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>To: {notification.recipient}</span>
            <span>
              {notification.createdAt.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
