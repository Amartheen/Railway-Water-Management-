import { User, Session } from '@supabase/supabase-js';

export type AppRole = 'admin' | 'station_master' | 'loco_pilot';

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  telegram_chat_id?: string;
  station?: string;
  train_id?: string;
}

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: AppRole | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, password: string, role: AppRole, phone?: string, telegramChatId?: string) => Promise<{ success: boolean; error?: string; fieldErrors?: Record<string, string> }>;
  logout: () => Promise<void>;
}

