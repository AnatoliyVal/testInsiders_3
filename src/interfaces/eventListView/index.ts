import type { CalendarEvent } from '../event';

export interface EventListViewProps {
  events: CalendarEvent[];
  onEdit: (event: CalendarEvent) => void;
  onDelete: (id: string) => void;
}
