import { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { Timestamp } from 'firebase/firestore';
import type { EventFormData, EventFormProps } from '../../interfaces/eventForm';

function toDatetimeLocalString(date: Date | Timestamp | undefined): string {
  if (!date) return '';
  const d = date instanceof Timestamp ? date.toDate() : date;
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

function addHours(dateStr: string, hours: number): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  d.setHours(d.getHours() + hours);
  return toDatetimeLocalString(d);
}

export default function EventForm({ onSubmit, initialData, onCancel, onDelete }: EventFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [startDateStr, setStartDateStr] = useState(() =>
    toDatetimeLocalString(initialData?.startDate),
  );
  const [endDateStr, setEndDateStr] = useState(() =>
    toDatetimeLocalString(initialData?.endDate),
  );
  const [importance, setImportance] = useState<CalendarEvent['importance']>(
    initialData?.importance ?? 'normal',
  );

  const handleStartChange = (value: string) => {
    setStartDateStr(value);
    if (value && (!endDateStr || new Date(endDateStr) <= new Date(value))) {
      setEndDateStr(addHours(value, 1));
    }
  };

  const endBeforeStart =
    startDateStr !== '' && endDateStr !== '' && new Date(endDateStr) <= new Date(startDateStr);

  const isValid = title.trim() !== '' && startDateStr !== '' && endDateStr !== '' && !endBeforeStart;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit({
      title: title.trim(),
      description,
      startDate: new Date(startDateStr),
      endDate: new Date(endDateStr),
      importance,
    });
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={2}>
        <TextField
          label="Назва"
          required
          fullWidth
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <TextField
          label="Опис"
          fullWidth
          multiline
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Початок події"
            type="datetime-local"
            required
            fullWidth
            slotProps={{ inputLabel: { shrink: true } }}
            value={startDateStr}
            onChange={(e) => handleStartChange(e.target.value)}
          />
          <Box sx={{ flexGrow: 1 }}>
            <TextField
              label="Завершення події"
              type="datetime-local"
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={endDateStr}
              onChange={(e) => setEndDateStr(e.target.value)}
              error={endBeforeStart}
            />
            {endBeforeStart && (
              <FormHelperText error>
                Завершення не може бути раніше початку
              </FormHelperText>
            )}
          </Box>
        </Stack>

        <FormControl fullWidth>
          <InputLabel>Важливість</InputLabel>
          <Select
            label="Важливість"
            value={importance}
            onChange={(e) => setImportance(e.target.value as CalendarEvent['importance'])}
          >
            <MenuItem value="normal">Звичайна</MenuItem>
            <MenuItem value="important">Важлива</MenuItem>
            <MenuItem value="critical">Критична</MenuItem>
          </Select>
        </FormControl>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, pt: 1 }}>
          <Box>
            {initialData?.id && onDelete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => {
                  if (window.confirm('Видалити цю подію?')) {
                    onDelete(initialData.id!);
                  }
                }}
              >
                Видалити
              </Button>
            )}
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" onClick={onCancel}>
              Скасувати
            </Button>
            <Button type="submit" variant="contained" disabled={!isValid}>
              Зберегти
            </Button>
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}
