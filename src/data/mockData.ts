import { User, Train, Station, DashboardStats, Notification } from '@/types';

// Mock users data
export const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@railway.gov.in',
    name: 'Railway Admin',
    role: 'admin',
    phone: '+919876543210',
    telegramChatId: '123456789',
    createdAt: new Date('2024-01-01'),
  },
  {
    id: '2',
    email: 'sm.delhi@railway.gov.in',
    name: 'Rajesh Kumar',
    role: 'station_master',
    phone: '+919876543211',
    telegramChatId: '123456790',
    station: 'New Delhi',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '3',
    email: 'pilot.sharma@railway.gov.in',
    name: 'Vikram Sharma',
    role: 'loco_pilot',
    phone: '+919876543212',
    telegramChatId: '123456791',
    trainId: '12301',
    createdAt: new Date('2024-02-01'),
  },
];

// Mock trains data
export const mockTrains: Train[] = [
  {
    id: '1',
    trainNumber: '12301',
    trainName: 'Rajdhani Express',
    status: 'on_time',
    currentStation: 'New Delhi',
    nextStation: 'Kanpur Central',
    departureTime: '16:55',
    arrivalTime: '22:30',
    locoPilotId: '3',
  },
  {
    id: '2',
    trainNumber: '12951',
    trainName: 'Mumbai Rajdhani',
    status: 'delayed',
    currentStation: 'Bhopal',
    nextStation: 'Mumbai Central',
    departureTime: '08:35',
    arrivalTime: '16:00',
    delay: 45,
  },
  {
    id: '3',
    trainNumber: '12259',
    trainName: 'Sealdah Duronto',
    status: 'departed',
    currentStation: 'Patna',
    nextStation: 'Dhanbad',
    departureTime: '20:05',
    arrivalTime: '06:15',
  },
  {
    id: '4',
    trainNumber: '12627',
    trainName: 'Karnataka Express',
    status: 'arrived',
    currentStation: 'Chennai Central',
    nextStation: 'Bangalore',
    departureTime: '06:00',
    arrivalTime: '11:30',
  },
  {
    id: '5',
    trainNumber: '12839',
    trainName: 'Chennai Mail',
    status: 'cancelled',
    currentStation: 'Vijayawada',
    nextStation: 'Chennai Central',
    departureTime: '23:00',
    arrivalTime: '08:00',
  },
];

// Mock stations data
export const mockStations: Station[] = [
  { id: '1', name: 'New Delhi', code: 'NDLS', stationMasterId: '2', totalPlatforms: 16, activeTrains: 12 },
  { id: '2', name: 'Mumbai Central', code: 'BCT', totalPlatforms: 12, activeTrains: 8 },
  { id: '3', name: 'Chennai Central', code: 'MAS', totalPlatforms: 14, activeTrains: 10 },
  { id: '4', name: 'Howrah Junction', code: 'HWH', totalPlatforms: 23, activeTrains: 15 },
  { id: '5', name: 'Bangalore City', code: 'SBC', totalPlatforms: 10, activeTrains: 7 },
];

// Mock notifications
export const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'both',
    recipient: '+919876543210',
    message: 'Train 12301 Rajdhani Express departed from New Delhi on time.',
    status: 'sent',
    createdAt: new Date('2024-12-10T16:55:00'),
    sentAt: new Date('2024-12-10T16:55:05'),
  },
  {
    id: '2',
    type: 'sms',
    recipient: '+919876543211',
    message: 'Train 12951 Mumbai Rajdhani delayed by 45 minutes at Bhopal.',
    status: 'sent',
    createdAt: new Date('2024-12-10T14:30:00'),
    sentAt: new Date('2024-12-10T14:30:03'),
  },
  {
    id: '3',
    type: 'telegram',
    recipient: '123456791',
    message: 'Schedule update: Train 12259 Sealdah Duronto arriving at Platform 5.',
    status: 'pending',
    createdAt: new Date('2024-12-10T19:00:00'),
  },
];

// Dashboard stats
export const mockDashboardStats: DashboardStats = {
  totalTrains: 156,
  activeTrains: 89,
  delayedTrains: 12,
  totalStations: 45,
  totalPilots: 234,
  notificationsSent: 1247,
};
