import type { CalendarEvent } from '../event';

export interface HeaderProps {
  events?: CalendarEvent[];
  onSearchSelect?: (event: CalendarEvent) => void;
}
