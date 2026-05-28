import { useEffect, useState } from 'react';
import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Fab,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../../contexts/AuthContext.tsx';
import {
  addEvent,
  deleteEvent,
  getEvents,
  updateEvent,
} from '../../services/eventService.ts';
import type { CalendarEvent } from '../../interfaces/event';
import type { ViewMode } from '../../interfaces/view';
import type { EventFormData } from '../../interfaces/eventForm';
import CalendarView from '../../components/CalendarView';
import  EventForm  from '../../components/EventForm';
import { EventListView } from '../../components/EventListView';
import  Header  from '../../components/Header';
import Sidebar from '../../components/Sidebar';

export function DashboardPage() {
  const { user } = useAuth();

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [highlightedDate, setHighlightedDate] = useState<Date | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getEvents(user.uid)
      .then(setEvents)
      .finally(() => setLoading(false));
  }, [user?.uid]);

  function openCreateModal() {
    setSelectedEvent(null);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setSelectedEvent(null);
  }

  function handleEventClick(event: CalendarEvent) {
    setSelectedEvent(event);
    setIsModalOpen(true);
  }

  async function handleSaveEvent(data: EventFormData) {
    if (!user) return;
    if (selectedEvent?.id) {
      await updateEvent(selectedEvent.id, data);
      setEvents((prev) =>
        prev.map((e) => (e.id === selectedEvent.id ? { ...e, ...data } : e)),
      );
    } else {
      const newId = await addEvent({ ...data, userId: user.uid });
      setEvents((prev) => [...prev, { id: newId, userId: user.uid, ...data }]);
    }
    closeModal();
  }

  async function handleDeleteEvent(id: string) {
    await deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
    closeModal();
  }

  function handleSearchSelect(event: CalendarEvent) {
    const raw = event.startDate;
    const date = raw instanceof Object && 'toDate' in raw
      ? (raw as { toDate: () => Date }).toDate()
      : raw as Date;
    setViewMode('calendar');
    setCalendarDate(date);
    setHighlightedDate(date);
    setTimeout(() => setHighlightedDate(null), 3500);
  }

  function handleSelectSlot(start: Date, end: Date) {
    setSelectedEvent({
      userId: user?.uid ?? '',
      title: '',
      description: '',
      importance: 'normal',
      startDate: start,
      endDate: end,
    });
    setIsModalOpen(true);
  }

  return (
    <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
      <Sidebar viewMode={viewMode} onViewModeChange={setViewMode} />
      <Header events={events} onSearchSelect={handleSearchSelect} />
      <Box sx={{ flex: 1, ml: '64px', mt: '64px', p: 3, minHeight: 'calc(100vh - 64px)' }}>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
          <CircularProgress />
        </Box>
      ) : viewMode === 'calendar' ? (
        <CalendarView
            events={events}
            onEventClick={handleEventClick}
            onSelectSlot={handleSelectSlot}
            externalDate={calendarDate}
            onExternalNavigate={setCalendarDate}
            highlightedDate={highlightedDate}
          />
      ) : (
        <EventListView
          events={events}
          onEdit={handleEventClick}
          onDelete={handleDeleteEvent}
        />
      )}

      <Fab
        color="primary"
        aria-label="Додати подію"
        onClick={openCreateModal}
        sx={{ position: 'fixed', bottom: 32, right: 32 }}
      >
        <AddIcon />
      </Fab>

      <Dialog open={isModalOpen} onClose={closeModal} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedEvent ? 'Редагувати подію' : 'Нова подія'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <EventForm
              initialData={selectedEvent ?? undefined}
              onSubmit={handleSaveEvent}
              onCancel={closeModal}
              onDelete={handleDeleteEvent}
            />
          </Box>
        </DialogContent>
      </Dialog>
      </Box>
    </Box>
  );
}
