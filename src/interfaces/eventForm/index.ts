import type { CalendarEvent } from '../event';

export type EventFormData = Omit<CalendarEvent, 'id' | 'userId'>;

export interface EventFormProps {
  onSubmit: (data: EventFormData) => void;
  initialData?: CalendarEvent;
  onCancel: () => void;
  onDelete?: (id: string) => void;
}
