import type { Event } from 'react-big-calendar';
import type { CalendarEvent } from '../event';

export interface RbcEvent extends Event {
  resource: CalendarEvent;
}

export interface CalendarViewProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onSelectSlot: (start: Date, end: Date) => void;
  externalDate?: Date;
  onExternalNavigate?: (date: Date) => void;
  highlightedDate?: Date | null;
}
