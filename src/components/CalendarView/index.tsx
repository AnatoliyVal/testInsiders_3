import { useEffect, useMemo, useState } from 'react';
import { Calendar, dateFnsLocalizer, type EventPropGetter, type View } from 'react-big-calendar';
import { format, getDay, parse, startOfWeek } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { Timestamp } from 'firebase/firestore';
import { Box } from '@mui/material';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import type { CalendarEvent } from '../../interfaces/event';
import type { CalendarViewProps, RbcEvent } from '../../interfaces/calendarView';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { 'en-US': enUS },
});

const IMPORTANCE_COLORS: Record<CalendarEvent['importance'], string> = {
  normal: '#1976d2',
  important: '#ed6c02',
  critical: '#d32f2f',
};

function toDate(date: Date | Timestamp): Date {
  return date instanceof Timestamp ? date.toDate() : date;
}

export default function CalendarView({ events, onEventClick, onSelectSlot, externalDate, onExternalNavigate, highlightedDate }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(externalDate ?? new Date());
  const [currentView, setCurrentView] = useState<View>('month');

  useEffect(() => {
    if (externalDate) setCurrentDate(externalDate);
  }, [externalDate]);

  const rbcEvents = useMemo<RbcEvent[]>(
    () =>
      events
        .filter((event) => event.startDate && event.endDate)
        .map((event) => ({
          title: event.title,
          start: toDate(event.startDate),
          end: toDate(event.endDate),
          resource: event,
        })),
    [events],
  );

  const eventPropGetter: EventPropGetter<RbcEvent> = (event) => ({
    style: {
      backgroundColor: IMPORTANCE_COLORS[event.resource.importance],
      borderColor: IMPORTANCE_COLORS[event.resource.importance],
      color: '#fff',
      borderRadius: '4px',
    },
  });

  return (
    <Box sx={{ height: '80vh' }}>
      <Calendar<RbcEvent>
        localizer={localizer}
        events={rbcEvents}
        startAccessor="start"
        endAccessor="end"
        culture="en-US"
        date={currentDate}
        view={currentView}
        onNavigate={(d) => { setCurrentDate(d); onExternalNavigate?.(d); }}
        onView={setCurrentView}
        selectable
        dayPropGetter={(date: Date) => {
          if (
            highlightedDate &&
            date.getFullYear() === highlightedDate.getFullYear() &&
            date.getMonth() === highlightedDate.getMonth() &&
            date.getDate() === highlightedDate.getDate()
          ) {
            return { className: 'highlight-day-animation' };
          }
          return {};
        }}
        eventPropGetter={eventPropGetter}
        onSelectEvent={(event) => onEventClick(event.resource)}
        onSelectSlot={(slotInfo) => onSelectSlot(slotInfo.start, slotInfo.end)}
        style={{ height: '100%' }}
      />
    </Box>
  );
}
