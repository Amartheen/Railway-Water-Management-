import { Train } from '@/types';
import { cn } from '@/lib/utils';
import { Clock, MapPin, ArrowRight } from 'lucide-react';

interface TrainCardProps {
  train: Train;
  onClick?: () => void;
}

const statusStyles = {
  on_time: { bg: 'bg-success/10', text: 'text-success', label: 'On Time' },
  delayed: { bg: 'bg-warning/10', text: 'text-warning', label: 'Delayed' },
  cancelled: { bg: 'bg-destructive/10', text: 'text-destructive', label: 'Cancelled' },
  departed: { bg: 'bg-primary/10', text: 'text-primary', label: 'Departed' },
  arrived: { bg: 'bg-accent/10', text: 'text-accent', label: 'Arrived' },
};

export function TrainCard({ train, onClick }: TrainCardProps) {
  const status = statusStyles[train.status];

  return (
    <div
      onClick={onClick}
      className={cn(
        "p-5 rounded-xl border border-border bg-card transition-all duration-300",
        onClick && "cursor-pointer hover:shadow-card hover:border-primary/30 hover:scale-[1.01]"
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-foreground">{train.trainName}</h3>
          <p className="text-sm text-muted-foreground font-mono">{train.trainNumber}</p>
        </div>
        <span className={cn("px-3 py-1 rounded-full text-xs font-medium", status.bg, status.text)}>
          {status.label}
          {train.delay && train.status === 'delayed' && ` (+${train.delay}m)`}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
        <MapPin className="w-4 h-4 text-primary" />
        <span>{train.currentStation}</span>
        <ArrowRight className="w-4 h-4" />
        <span>{train.nextStation}</span>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Dep: {train.departureTime}</span>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Arr: {train.arrivalTime}</span>
        </div>
      </div>
    </div>
  );
}
