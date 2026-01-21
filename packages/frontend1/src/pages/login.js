import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  Login as LoginIcon,
} from '@mui/icons-material';
import toastService from '../services/toastService';
import { useContext } from 'react';
import { UserContext } from '../contextoCarrito/usuarioContexto';

const MAX_INTENTOS = 5;
const TIEMPO_BLOQUEO_MS = 5 * 60 * 1000; // 15 minutos

const Login = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);
  const [tiempoRestante, setTiempoRestante] = useState(0);

  const { login, isAuthenticated, loading: authLoading } = useContext(UserContext);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Esperar a que termine la verificación del token
    if (authLoading) return;

    // Si ya está autenticado, redirigir al home
    if (isAuthenticated) {
      router.push('/');
    }

    // Verificar si hay bloqueo activo
    const bloqueoData = localStorage.getItem('loginBloqueo');
    if (bloqueoData) {
      const { timestamp, intentos } = JSON.parse(bloqueoData);
      const tiempoTranscurrido = Date.now() - timestamp;
      
      if (tiempoTranscurrido < TIEMPO_BLOQUEO_MS) {
        setBloqueado(true);
        setIntentosFallidos(intentos);
        setTiempoRestante(Math.ceil((TIEMPO_BLOQUEO_MS - tiempoTranscurrido) / 1000));
      } else {
        // Bloqueo expirado, limpiar
        localStorage.removeItem('loginBloqueo');
      }
    }
  }, [router, isAuthenticated, authLoading]);

  // Contador de tiempo restante de bloqueo
  useEffect(() => {
    if (bloqueado && tiempoRestante > 0) {
      const timer = setTimeout(() => {
        setTiempoRestante(prev => {
          if (prev <= 1) {
            setBloqueado(false);
            setIntentosFallidos(0);
            localStorage.removeItem('loginBloqueo');
            toastService.success('Cuenta desbloqueada. Puedes intentar nuevamente.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [bloqueado, tiempoRestante]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const registrarIntentoFallido = () => {
    const nuevosIntentos = intentosFallidos + 1;
    setIntentosFallidos(nuevosIntentos);

    if (nuevosIntentos >= MAX_INTENTOS) {
      const bloqueoData = {
        timestamp: Date.now(),
        intentos: nuevosIntentos
      };
      localStorage.setItem('loginBloqueo', JSON.stringify(bloqueoData));
      setBloqueado(true);
      setTiempoRestante(TIEMPO_BLOQUEO_MS / 1000);
      
      toastService.error(`Demasiados intentos fallidos. Cuenta bloqueada por 15 minutos.`);
    } else {
      toastService.warning(`Intento fallido. Quedan ${MAX_INTENTOS - nuevosIntentos} intentos.`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (bloqueado) {
      toastService.error(`Cuenta bloqueada. Espera ${Math.ceil(tiempoRestante / 60)} minutos.`);
      return;
    }

    if (!formData.email || !formData.password) {
      toastService.error('Por favor completa todos los campos');
      return;
    }

    setLoading(true);

    login(formData.email, formData.password)
      .then(result => {
        if (result.success) {
          // Login exitoso - limpiar intentos fallidos
          localStorage.removeItem('loginBloqueo');
          setIntentosFallidos(0);
          const usuario = result.usuario;
          toastService.success(`¡Bienvenido ${usuario.nombre}!`);

          // Redirigir según el tipo de usuario
          if (usuario.tipo === 'VENDEDOR') {
            router.push('/vendedor/productos');
          } else {
            router.push('/');
          }
        } else {
          registrarIntentoFallido();
          toastService.error(result.error || 'Error al iniciar sesión');
        }
      })
      .catch(error => {
        registrarIntentoFallido();
        console.error('Error en login:', error);
      })
      .finally(() => setLoading(false));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <Head>
        <title>Iniciar Sesión - Tienda Sol</title>
      </Head>

      <Box
        sx={{
          minHeight: '100vh',
          bgcolor: 'background.default',
          py: 4,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Container maxWidth="sm">
          <Paper
            elevation={3}
            sx={{ p: 4, borderRadius: 3 }}
          >
            {/* Header */}
            <Stack spacing={2} sx={{ mb: 4, textAlign: 'center' }}>
              <Link href="/" passHref legacyBehavior>
                <Typography
                  component="a"
                  variant="h4"
                  sx={{
                    textDecoration: 'none',
                    color: 'primary.main',
                    fontWeight: 700,
                    '&:hover': { opacity: 0.8 },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                  }}
                  aria-label="Volver a la página principal de Tienda Sol"
                >
                  {/* SVG Sun Icon */}
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="5" fill="currentColor"/>
                    <path d="M12 1v3m0 16v3M3.22 3.22l2.12 2.12m13.44 13.44l2.12 2.12M1 12h3m16 0h3M3.22 20.78l2.12-2.12m13.44-13.44l2.12-2.12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Tienda Sol
                </Typography>
              </Link>
              <Typography variant="h5" component="h1" id="login-heading" fontWeight={600}>
                ¡Bienvenido de nuevo!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ingresa tus credenciales para acceder a tu cuenta
              </Typography>
            </Stack>

            {/* Información de desarrollo */}
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>🔧 Modo Desarrollo:</strong> Usa email y contraseña reales.
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, fontSize: '0.85rem' }}>
                💡 Si no tienes cuenta, <Link href="/registro" style={{ color: 'inherit', fontWeight: 600 }}>regístrate aquí</Link>
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, fontSize: '0.85rem', color: 'warning.main' }}>
                ⚠️ Sesión expira en 10 minutos de inactividad
              </Typography>
            </Alert>

            {/* Alerta de bloqueo */}
            {bloqueado && (
              <Alert severity="error" sx={{ mb: 3 }}>
                <Typography variant="body2" fontWeight={600}>
                  🔒 Cuenta bloqueada temporalmente
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Demasiados intentos fallidos de inicio de sesión.
                </Typography>
                <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>
                  Tiempo restante: {formatTime(tiempoRestante)}
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(tiempoRestante / (TIEMPO_BLOQUEO_MS / 1000)) * 100}
                  sx={{ mt: 2 }}
                />
              </Alert>
            )}

            {/* Alerta de intentos fallidos */}
            {!bloqueado && intentosFallidos > 0 && (
              <Alert severity="warning" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  ⚠️ Intentos fallidos: {intentosFallidos}/{MAX_INTENTOS}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, fontSize: '0.85rem' }}>
                  Después de {MAX_INTENTOS} intentos, la cuenta se bloqueará por 15 minutos.
                </Typography>
              </Alert>
            )}

            {/* Formulario */}
            <Stack
              component="form"
              spacing={3}
              onSubmit={handleSubmit}
              aria-labelledby="login-heading"
              noValidate
            >
              <TextField
                type="email"
                id="email"
                name="email"
                label="Correo Electrónico"
                value={formData.email}
                onChange={handleChange}
                placeholder="ejemplo@correo.com"
                required
                fullWidth
                autoComplete="email"
                disabled={loading}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>📧</Typography>,
                }}
                aria-required="true"
                aria-describedby="email-help"
              />

              <TextField
                type="password"
                id="password"
                name="password"
                label="Contraseña"
                value={formData.password}
                onChange={handleChange}
                placeholder="Ingresa tu contraseña"
                required
                fullWidth
                autoComplete="current-password"
                disabled={loading}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>🔒</Typography>,
                }}
                aria-required="true"
                aria-describedby="password-help"
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                startIcon={<LoginIcon />}
                disabled={loading || bloqueado}
                aria-label="Iniciar sesión en tu cuenta"
              >
                {loading ? 'Iniciando sesión...' : bloqueado ? `Bloqueado (${formatTime(tiempoRestante)})` : 'Iniciar Sesión'}
              </Button>
            </Stack>

            {/* Footer */}
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                ¿No tienes cuenta?{' '}
                <Link href="/registro" passHref legacyBehavior>
                  <Typography
                    component="a"
                    variant="body2"
                    sx={{
                      color: 'primary.main',
                      textDecoration: 'none',
                      fontWeight: 600,
                      '&:hover': { textDecoration: 'underline' },
                    }}
                    aria-label="Ir a página de registro"
                  >
                    Regístrate aquí
                  </Typography>
                </Link>
              </Typography>
            </Box>
          </Paper>
        </Container>
      </Box>
    </>
  );
};

export default Login;
