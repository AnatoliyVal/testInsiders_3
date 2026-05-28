import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';
import { Timestamp } from 'firebase/firestore';
import type { CalendarEvent } from '../../interfaces/event';
import type { EventListViewProps } from '../../interfaces/eventListView';

type ImportanceFilter = 'all' | CalendarEvent['importance'];

const IMPORTANCE_CHIP: Record<
  CalendarEvent['importance'],
  { label: string; color: 'primary' | 'warning' | 'error' }
> = {
  normal: { label: 'Звичайна', color: 'primary' },
  important: { label: 'Важлива', color: 'warning' },
  critical: { label: 'Критична', color: 'error' },
};

function toDate(date: Date | Timestamp | undefined | null): Date | null {
  if (!date) return null;
  return date instanceof Timestamp ? date.toDate() : date;
}

export function EventListView({ events, onEdit, onDelete }: EventListViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterImportance, setFilterImportance] = useState<ImportanceFilter>('all');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  function handleDeleteClick(id: string) { setPendingDeleteId(id); }

  function handleConfirmDelete() {
    if (pendingDeleteId) {
      onDelete(pendingDeleteId);
      setPendingDeleteId(null);
    }
  }

  function handleCancelDelete() { setPendingDeleteId(null); }

  const filteredEvents = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return events.filter((event) => {
      const matchesSearch =
        event.title.toLowerCase().includes(q) ||
        (event.description ?? '').toLowerCase().includes(q);
      const matchesImportance =
        filterImportance === 'all' || event.importance === filterImportance;
      return matchesSearch && matchesImportance;
    });
  }, [events, searchQuery, filterImportance]);

  return (
    <Box>
      <Toolbar disableGutters sx={{ gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          label="Пошук"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 200 }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Важливість</InputLabel>
          <Select
            label="Важливість"
            value={filterImportance}
            onChange={(e) => setFilterImportance(e.target.value as ImportanceFilter)}
          >
            <MenuItem value="all">Всі</MenuItem>
            <MenuItem value="normal">Звичайна</MenuItem>
            <MenuItem value="important">Важлива</MenuItem>
            <MenuItem value="critical">Критична</MenuItem>
          </Select>
        </FormControl>
      </Toolbar>

      {filteredEvents.length === 0 ? (
        <Typography color="text.secondary" sx={{ textAlign: 'center', mt: 6 }}>
          Подій не знайдено
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {filteredEvents.map((event) => {
            const chip = IMPORTANCE_CHIP[event.importance];
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event.id}>
                <Card
                  variant="outlined"
                  sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
                        {event.title}
                      </Typography>
                      <Chip label={chip.label} color={chip.color} size="small" />
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {(() => {
                        const start = toDate(event.startDate);
                        const end = toDate(event.endDate);
                        if (!start) return 'Дата не вказана';
                        return (
                          <>
                            {format(start, 'd MMMM yyyy, HH:mm', { locale: uk })}
                            {end ? ` – ${format(end, 'HH:mm', { locale: uk })}` : ''}
                          </>
                        );
                      })()}
                    </Typography>
                    {event.description && (
                      <Typography variant="body2" color="text.secondary">
                        {event.description}
                      </Typography>
                    )}
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
                    <IconButton
                      size="small"
                      aria-label="Редагувати"
                      onClick={() => onEdit(event)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      aria-label="Видалити"
                      onClick={() => handleDeleteClick(event.id!)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
      <Dialog open={pendingDeleteId !== null} onClose={handleCancelDelete}>
        <DialogTitle>Видалити подію?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Цю дію неможливо скасувати. Подію буде видалено назавжди.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete}>Скасувати</Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Видалити
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
