import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Fade,
  Grid,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { FirebaseError } from 'firebase/app';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.tsx';
import type { AuthPageProps, Mode } from '../../interfaces/authPage';

function getLoginError(error: FirebaseError): string {
  switch (error.code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password': return 'Невірний email або пароль.';
    case 'auth/invalid-email': return 'Невірний формат email.';
    case 'auth/too-many-requests': return 'Забагато спроб. Спробуйте пізніше.';
    case 'auth/popup-closed-by-user': return 'Вікно авторизації було закрито.';
    default: return 'Сталася помилка. Спробуйте ще раз.';
  }
}

function getRegisterError(error: FirebaseError): string {
  switch (error.code) {
    case 'auth/email-already-in-use': return 'Цей email вже використовується.';
    case 'auth/invalid-email': return 'Невірний формат email.';
    case 'auth/weak-password': return 'Пароль закороткий. Мінімум 6 символів.';
    case 'auth/popup-closed-by-user': return 'Вікно авторизації було закрито.';
    default: return 'Сталася помилка. Спробуйте ще раз.';
  }
}

function GoogleIcon() {
  return (
    <Box component="svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" sx={{ width: 20, height: 20, flexShrink: 0 }}>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Box>
  );
}

const FEATURES = [
  'Додавай та редагуй події в пару кліків',
  'Перегляд у вигляді календаря або списку',
  'Фільтрація та пошук за ключовими словами',
];

export default function AuthPage({ initialMode = 'login' }: AuthPageProps) {
  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [visible, setVisible] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    setVisible(false);
    setTimeout(() => {
      setMode(next);
      setEmail('');
      setPassword('');
      setError('');
      setVisible(true);
    }, 220);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Будь ласка, заповніть усі поля.'); return; }
    if (mode === 'register' && password.length < 6) {
      setError('Пароль повинен містити щонайменше 6 символів.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(email, password);
      }
      navigate('/');
    } catch (err) {
      const fn = mode === 'login' ? getLoginError : getRegisterError;
      setError(err instanceof FirebaseError ? fn(err) : 'Сталася помилка.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      setError(err instanceof FirebaseError ? getLoginError(err) : 'Сталася помилка.');
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      <Grid container sx={{ flex: 1 }}>

        <Grid
          size={{ xs: 0, md: 5 }}
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            px: 6,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #8ec5fc 100%)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""', position: 'absolute',
              width: 300, height: 300, borderRadius: '50%',
              background: 'rgba(255,255,255,0.07)', top: -60, right: -80,
            },
            '&::after': {
              content: '""', position: 'absolute',
              width: 200, height: 200, borderRadius: '50%',
              background: 'rgba(255,255,255,0.05)', bottom: 40, left: -60,
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 5 }}>
            <Box sx={{ width: 44, height: 44, borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
              <CalendarMonthRoundedIcon sx={{ color: '#fff', fontSize: 26 }} />
            </Box>
            <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700 }}>Calendar</Typography>
          </Box>

          <Typography variant="h3" sx={{ color: '#fff', fontWeight: 800, lineHeight: 1.2, mb: 2 }}>
            Керуй своїми подіями легко
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.8)', mb: 5, lineHeight: 1.7 }}>
            Плануй, організовуй та відстежуй усі свої події в одному зручному місці.
          </Typography>

          <Stack spacing={2}>
            {FEATURES.map((f) => (
              <Box key={f} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckCircleOutlineRoundedIcon sx={{ color: 'rgba(255,255,255,0.9)', fontSize: 20 }} />
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }}>{f}</Typography>
              </Box>
            ))}
          </Stack>
        </Grid>

        <Grid
          size={{ xs: 12, md: 7 }}
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F3F4F6', px: { xs: 2, sm: 4 }, py: 4 }}
        >
          <Fade in={visible} timeout={220}>
            <Box
              sx={{
                width: '100%', maxWidth: 420,
                bgcolor: '#FFFFFF', borderRadius: '20px',
                p: { xs: 3, sm: 4.5 },
                boxShadow: '0 8px 40px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)',
                border: 'none',
              }}
            >
              <Box sx={{ mb: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 800, color: '#111827', mb: 0.5 }}>
                  {isLogin ? 'Увійти' : 'Реєстрація'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {isLogin
                    ? 'З поверненням! Будь ласка, введіть свої дані.'
                    : 'Створіть акаунт, щоб почати роботу.'}
                </Typography>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }} onClose={() => setError('')}>
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={2}>
                  <TextField
                    label="Email" type="email" fullWidth required
                    autoComplete="email" value={email}
                    onChange={(e) => setEmail(e.target.value)} disabled={loading}
                  />
                  <TextField
                    label="Пароль" type="password" fullWidth required
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    helperText={!isLogin ? 'Мінімум 6 символів' : undefined}
                    value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading}
                  />
                  <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ mt: 1, py: 1.4, fontSize: '1rem' }}>
                    {loading ? <CircularProgress size={24} color="inherit" /> : (isLogin ? 'Увійти' : 'Зареєструватись')}
                  </Button>
                </Stack>
              </Box>

              <Divider sx={{ my: 3, color: 'text.secondary', fontSize: 13 }}>або</Divider>

              <Button
                fullWidth variant="outlined" size="large"
                onClick={handleGoogle} disabled={loading}
                startIcon={<GoogleIcon />}
                sx={{ py: 1.4, borderColor: '#E5E7EB', color: '#374151', '&:hover': { borderColor: '#2563EB', bgcolor: '#F5F8FF' } }}
              >
                {isLogin ? 'Увійти через Google' : 'Продовжити через Google'}
              </Button>

              <Typography variant="body2" sx={{ mt: 3, textAlign: 'center', color: 'text.secondary' }}>
                {isLogin ? 'Немає акаунту? ' : 'Вже є акаунт? '}
                <Link
                  component="button" type="button" underline="hover"
                  onClick={() => switchMode(isLogin ? 'register' : 'login')}
                  sx={{ fontWeight: 600, color: '#2563EB', cursor: 'pointer', background: 'none', border: 'none', p: 0 }}
                >
                  {isLogin ? 'Зареєструватись' : 'Увійти'}
                </Link>
              </Typography>
            </Box>
          </Fade>
        </Grid>

      </Grid>
    </Box>
  );
}
