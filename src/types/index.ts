export type UserRole = 'admin' | 'station_master' | 'loco_pilot';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  telegramChatId?: string;
  station?: string;
  trainId?: string;
  createdAt: Date;
}

export interface Train {
  id: string;
  trainNumber: string;
  trainName: string;
  status: 'on_time' | 'delayed' | 'cancelled' | 'departed' | 'arrived';
  currentStation: string;
  nextStation: string;
  departureTime: string;
  arrivalTime: string;
  locoPilotId?: string;
  delay?: number;
}

export interface Station {
  id: string;
  name: string;
  code: string;
  stationMasterId?: string;
  totalPlatforms: number;
  activeTrains: number;
}

export interface Notification {
  id: string;
  type: 'sms' | 'telegram' | 'both';
  recipient: string;
  message: string;
  status: 'pending' | 'sent' | 'failed';
  createdAt: Date;
  sentAt?: Date;
}

export interface DashboardStats {
  totalTrains: number;
  activeTrains: number;
  delayedTrains: number;
  totalStations: number;
  totalPilots: number;
  notificationsSent: number;
}
