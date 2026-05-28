import type { Timestamp } from 'firebase/firestore';

export interface CalendarEvent {
  id?: string;
  userId: string;
  title: string;
  startDate: Date | Timestamp;
  endDate: Date | Timestamp;
  description: string;
  importance: 'normal' | 'important' | 'critical';
}
