import { Train, TrainFront, Building2, Shield, User } from 'lucide-react';
import { UserRole } from '@/types';

interface RoleCardProps {
  role: UserRole;
  title: string;
  description: string;
  isSelected: boolean;
  onSelect: () => void;
}

const roleIcons: Record<UserRole, React.ReactNode> = {
  admin: <Shield className="w-8 h-8" />,
  station_master: <Building2 className="w-8 h-8" />,
  loco_pilot: <TrainFront className="w-8 h-8" />,
};

const roleColors: Record<UserRole, string> = {
  admin: 'from-primary to-warning',
  station_master: 'from-accent to-success',
  loco_pilot: 'from-primary to-destructive',
};

export function RoleCard({ role, title, description, isSelected, onSelect }: RoleCardProps) {
  return (
    <button
      onClick={onSelect}
      className={`
        relative w-full p-5 rounded-xl border-2 transition-all duration-300 text-left group
        ${isSelected 
          ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20' 
          : 'border-border bg-card hover:border-primary/50 hover:bg-card/80'
        }
      `}
    >
      <div className={`
        absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl
        bg-gradient-to-br ${roleColors[role]} 
      `} style={{ opacity: isSelected ? 0.1 : 0 }} />
      
      <div className="relative flex items-start gap-4">
        <div className={`
          p-3 rounded-lg transition-all duration-300
          ${isSelected 
            ? 'bg-primary text-primary-foreground' 
            : 'bg-secondary text-muted-foreground group-hover:text-primary'
          }
        `}>
          {roleIcons[role]}
        </div>
        
        <div className="flex-1">
          <h3 className={`
            font-semibold text-lg mb-1 transition-colors
            ${isSelected ? 'text-primary' : 'text-foreground'}
          `}>
            {title}
          </h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        
        <div className={`
          w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300
          ${isSelected 
            ? 'border-primary bg-primary' 
            : 'border-muted-foreground'
          }
        `}>
          {isSelected && (
            <div className="w-2 h-2 rounded-full bg-primary-foreground" />
          )}
        </div>
      </div>
    </button>
  );
}
