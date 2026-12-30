/**
 * One list of services. Add a line here and the service appears in All services and in search.
 * `route` opens a screen in this app. A service without a route is shown as "Coming next".
 */
import type { Href } from 'expo-router';
import type { IconName } from '@/ui/icons';
import type { Role } from './types';

export interface Service { id: string; label: string; group: string; icon: IconName; route?: Href; role?: Role }

export const SERVICES: Service[] = [
  { id: 'team', label: 'My team', group: 'Team', icon: 'people', route: '/team', role: 'manager' },
  { id: 'offer', label: 'Offer letter', group: 'My journey', icon: 'doc', route: '/offer', role: 'employee' },
  { id: 'roadmap', label: 'Roadmap', group: 'My journey', icon: 'pin', route: '/roadmap', role: 'employee' },
  { id: 'stay', label: 'My stay', group: 'My journey', icon: 'bed', route: '/stay', role: 'employee' },
  { id: 'bus', label: 'Bus and induction', group: 'My journey', icon: 'bus', route: '/bus', role: 'employee' },
  { id: 'area', label: 'Press Shop', group: 'My journey', icon: 'press', route: '/area', role: 'employee' },
  { id: 'progress', label: 'Onboarding progress', group: 'My journey', icon: 'list', route: '/progress', role: 'employee' },
  { id: 'week', label: 'My week', group: 'Time and leave', icon: 'clock', route: '/week', role: 'employee' },
  { id: 'leave', label: 'Apply for leave', group: 'Time and leave', icon: 'leave', route: '/leave', role: 'employee' },
  { id: 'dials', label: 'Quick dials', group: 'Help', icon: 'dial', route: '/dials' },
  { id: 'people', label: 'People', group: 'Help', icon: 'people', route: '/people' },
  { id: 'attendance', label: 'Attendance', group: 'Coming next', icon: 'clock' },
  { id: 'pay', label: 'Salary and payslip', group: 'Coming next', icon: 'pay' },
  { id: 'canteen', label: 'Canteen menu', group: 'Coming next', icon: 'food' },
  { id: 'shuttle', label: 'Shuttle', group: 'Coming next', icon: 'bus' },
  { id: 'gate', label: 'Gate pass', group: 'Coming next', icon: 'gate' },
  { id: 'rooms', label: 'Meeting rooms', group: 'Coming next', icon: 'room' },
  { id: 'id', label: 'Digital ID', group: 'Coming next', icon: 'id' },
  { id: 'travel', label: 'Business travel', group: 'Coming next', icon: 'bag' },
  { id: 'hospital', label: 'Hospitalization', group: 'Coming next', icon: 'hosp' },
];

export const servicesFor = (role: Role) => SERVICES.filter((s) => !s.role || s.role === role);
export const service = (id: string) => SERVICES.find((s) => s.id === id)!;
