import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { FirebaseError } from 'firebase/app';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.tsx';

function getFirebaseErrorMessage(error: FirebaseError): string {
  switch (error.code) {
    case 'auth/email-already-in-use':
      return 'Цей email вже використовується.';
    case 'auth/invalid-email':
      return 'Невірний формат email.';
    case 'auth/weak-password':
      return 'Пароль закороткий. Мінімум 6 символів.';
    case 'auth/popup-closed-by-user':
      return 'Вікно авторизації було закрито.';
    default:
      return 'Сталася помилка. Спробуйте ще раз.';
  }
}

function GoogleIcon() {
  return (
    <Box
      component="svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      sx={{ width: 20, height: 20, flexShrink: 0 }}
    >
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Box>
  );
}

export function Index() {
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Будь ласка, заповніть усі поля.');
      return;
    }
    if (password.length < 6) {
      setError('Пароль повинен містити щонайменше 6 символів.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await register(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof FirebaseError ? getFirebaseErrorMessage(err) : 'Сталася помилка.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      setError(err instanceof FirebaseError ? getFirebaseErrorMessage(err) : 'Сталася помилка.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 2 }}>
          <Typography component="h1" variant="h5" sx={{ mb: 3, textAlign: 'center', fontWeight: 700 }}>
            Реєстрація
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleRegister} noValidate>
            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              margin="normal"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            <TextField
              label="Пароль"
              type="password"
              fullWidth
              required
              margin="normal"
              autoComplete="new-password"
              helperText="Мінімум 6 символів"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{ mt: 2, mb: 1 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Зареєструватись'}
            </Button>
          </Box>

          <Divider sx={{ my: 2 }}>або</Divider>

          <Button
            fullWidth
            variant="outlined"
            size="large"
            onClick={handleGoogleRegister}
            disabled={loading}
            startIcon={<GoogleIcon />}
          >
            Продовжити через Google
          </Button>

          <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
            Вже є акаунт?{' '}
            <Link component={RouterLink} to="/login" underline="hover">
              Увійти
            </Link>
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
}
