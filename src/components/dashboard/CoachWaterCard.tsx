import { cn } from '@/lib/utils';
import { Droplets, AlertTriangle, Bell, BellOff, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

interface CoachWaterCardProps {
  coachId: string;
  coachNumber: string;
  waterLevel: number;
  lowThreshold: number;
  criticalThreshold: number;
  muteAlerts: boolean;
  lastUpdated: string;
  declineRate?: number;
  onToggleMute?: () => void;
}

export function CoachWaterCard({
  coachId,
  coachNumber,
  waterLevel,
  lowThreshold,
  criticalThreshold,
  muteAlerts,
  lastUpdated,
  declineRate,
  onToggleMute,
}: CoachWaterCardProps) {
  const getStatus = () => {
    if (waterLevel <= criticalThreshold) {
      return { label: 'CRITICAL', color: 'bg-destructive/20 text-destructive border-destructive/50' };
    }
    if (waterLevel <= lowThreshold) {
      return { label: 'LOW', color: 'bg-warning/20 text-warning border-warning/50' };
    }
    return { label: 'OK', color: 'bg-success/20 text-success border-success/50' };
  };

  const status = getStatus();
  const isCritical = waterLevel <= criticalThreshold;
  const isLow = waterLevel <= lowThreshold && !isCritical;

  return (
    <div
      className={cn(
        'p-4 rounded-xl border bg-card transition-all duration-300',
        isCritical && 'border-destructive/50 animate-pulse-glow',
        isLow && 'border-warning/50',
        !isCritical && !isLow && 'border-border'
      )}
    >
      {/* Critical Alert Banner */}
      {isCritical && (
        <div className="mb-3 p-2 rounded-lg bg-destructive/20 border border-destructive/50 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />
          <span className="text-sm font-medium text-destructive">CRITICAL WATER LEVEL</span>
        </div>
      )}

      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-foreground">{coachNumber}</h3>
          <p className="text-xs text-muted-foreground">ID: {coachId.slice(0, 8)}</p>
        </div>
        <span className={cn('px-2 py-1 rounded-full text-xs font-medium border', status.color)}>
          {status.label}
        </span>
      </div>

      {/* Water Level Gauge */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Droplets className={cn(
              'w-4 h-4',
              isCritical ? 'text-destructive' : isLow ? 'text-warning' : 'text-primary'
            )} />
            <span className="text-sm text-muted-foreground">Water Level</span>
          </div>
          <span className={cn(
            'text-lg font-bold',
            isCritical ? 'text-destructive' : isLow ? 'text-warning' : 'text-foreground'
          )}>
            {waterLevel}%
          </span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              isCritical ? 'bg-destructive' : isLow ? 'bg-warning' : 'bg-primary'
            )}
            style={{ width: `${waterLevel}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>Critical: {criticalThreshold}%</span>
          <span>Low: {lowThreshold}%</span>
        </div>
      </div>

      {/* Decline Rate */}
      {declineRate !== undefined && (
        <div className="mb-3 p-2 rounded-lg bg-secondary/50">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Decline Rate</span>
            <span className={cn(
              'font-medium',
              declineRate > 2 ? 'text-destructive' : declineRate > 1 ? 'text-warning' : 'text-muted-foreground'
            )}>
              {declineRate.toFixed(1)}% / min
              {declineRate > 2 && <AlertTriangle className="w-3 h-3 inline ml-1" />}
            </span>
          </div>
        </div>
      )}

      {/* Last Updated & Mute Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>
            {formatDistanceToNow(new Date(lastUpdated), { addSuffix: true })}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleMute}
          className="h-7 px-2"
        >
          {muteAlerts ? (
            <>
              <BellOff className="w-3 h-3 mr-1 text-muted-foreground" />
              <span className="text-xs">Muted</span>
            </>
          ) : (
            <>
              <Bell className="w-3 h-3 mr-1 text-primary" />
              <span className="text-xs">Active</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
