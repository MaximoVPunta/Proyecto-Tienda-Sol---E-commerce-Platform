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
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  PersonAdd as PersonAddIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import toastService from '../services/toastService';
import { useContext } from 'react';
import { UserContext } from '../contextoCarrito/usuarioContexto';

const Registro = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    password: '',
    confirmPassword: '',
    tipo: 'COMPRADOR'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [validacionPassword, setValidacionPassword] = useState({
    longitud: false,
    mayuscula: false,
    minuscula: false,
    numero: false,
    simbolo: false,
  });

  const { register, isAuthenticated } = useContext(UserContext);

  useEffect(() => {
    // Solo ejecutar en el cliente (no en SSR)
    if (typeof window === 'undefined') return;

    if (isAuthenticated) {
      router.push('/');
    }
  }, [router, isAuthenticated]);

  const validarPassword = (password) => {
    return {
      longitud: password.length >= 6,
      mayuscula: /[A-Z]/.test(password),
      minuscula: /[a-z]/.test(password),
      numero: /[0-9]/.test(password),
      simbolo: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Validar password en tiempo real
    if (name === 'password') {
      setValidacionPassword(validarPassword(value));
    }
    
    setError('');
  };

  const passwordEsValida = () => {
    return Object.values(validacionPassword).every(v => v === true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.nombre || !formData.email || !formData.password) {
      setError('Por favor completa todos los campos obligatorios');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    if (!passwordEsValida()) {
      setError('La contraseña no cumple con los requisitos de seguridad');
      setLoading(false);
      return;
    }

    register({
      nombre: formData.nombre,
      email: formData.email,
      password: formData.password,
      telefono: formData.telefono || undefined,
      tipo: formData.tipo
    })
      .then(result => {
        if (result.success) {
          const usuario = result.usuario;
          toastService.success('¡Cuenta creada exitosamente!');
          // Redirigir según el tipo de usuario
          if (usuario.tipo === 'VENDEDOR') {
            router.push('/vendedor/productos');
          } else {
            router.push('/');
          }
        } else {
          const mensaje = result.error || 'Error al crear cuenta';
          setError(mensaje);
          toastService.error(mensaje);
        }
      })
      .catch(error => {
        const mensaje = error.response?.data?.message || 'Error al crear cuenta';
        setError(mensaje);
        toastService.error(mensaje);
        console.error('Error en registro:', error);
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      <Head>
        <title>Registro - Tienda Sol</title>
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
                  }}
                  aria-label="Volver a la página principal de Tienda Sol"
                >
                  ☀️ Tienda Sol
                </Typography>
              </Link>
              <Typography variant="h5" component="h1" id="register-heading" fontWeight={600}>
                ¡Únete a nuestra comunidad!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Crea tu cuenta y comienza a disfrutar de todos los beneficios
              </Typography>
            </Stack>

            {/* Formulario */}
            <Stack
              component="form"
              spacing={3}
              onSubmit={handleSubmit}
              aria-labelledby="register-heading"
              noValidate
            >
              {error && (
                <Alert
                  severity="error"
                  onClose={() => setError('')}
                  role="alert"
                  aria-live="assertive"
                >
                  {error}
                </Alert>
              )}

              <TextField
                type="text"
                id="nombre"
                name="nombre"
                label="Nombre Completo"
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej: Juan Pérez"
                required
                fullWidth
                autoComplete="name"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>👤</Typography>,
                }}
                aria-required="true"
              />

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
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>📧</Typography>,
                }}
                aria-required="true"
              />

              <TextField
                type="tel"
                id="telefono"
                name="telefono"
                label="Teléfono"
                value={formData.telefono}
                onChange={handleChange}
                placeholder="Ej: +54 9 11 1234-5678"
                required
                fullWidth
                autoComplete="tel"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>📱</Typography>,
                }}
                aria-required="true"
              />

              <FormControl component="fieldset">
                <FormLabel component="legend" sx={{ mb: 1 }}>
                  🎯 ¿Qué deseas hacer?
                </FormLabel>
                <RadioGroup
                  aria-label="Tipo de cuenta"
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                >
                  <FormControlLabel
                    value="COMPRADOR"
                    control={<Radio />}
                    label="🛒 Comprador - Quiero comprar productos"
                  />
                  <FormControlLabel
                    value="VENDEDOR"
                    control={<Radio />}
                    label="🏪 Vendedor - Quiero vender mis productos"
                  />
                </RadioGroup>
              </FormControl>

              <TextField
                type="password"
                id="password"
                name="password"
                label="Contraseña"
                value={formData.password}
                onChange={handleChange}
                placeholder="Mínimo 6 caracteres"
                required
                fullWidth
                autoComplete="new-password"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>🔒</Typography>,
                }}
                aria-required="true"
              />

              {/* Indicador de fuerza de contraseña */}
              {formData.password && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" fontWeight={600} gutterBottom>
                    Requisitos de contraseña:
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        {validacionPassword.longitud ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          <CancelIcon color="error" />
                        )}
                      </ListItemIcon>
                      <ListItemText primary="Mínimo 6 caracteres" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        {validacionPassword.mayuscula ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          <CancelIcon color="error" />
                        )}
                      </ListItemIcon>
                      <ListItemText primary="Al menos una letra mayúscula (A-Z)" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        {validacionPassword.minuscula ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          <CancelIcon color="error" />
                        )}
                      </ListItemIcon>
                      <ListItemText primary="Al menos una letra minúscula (a-z)" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        {validacionPassword.numero ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          <CancelIcon color="error" />
                        )}
                      </ListItemIcon>
                      <ListItemText primary="Al menos un número (0-9)" />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        {validacionPassword.simbolo ? (
                          <CheckCircleIcon color="success" />
                        ) : (
                          <CancelIcon color="error" />
                        )}
                      </ListItemIcon>
                      <ListItemText primary="Al menos un símbolo (!@#$%^&*...)" />
                    </ListItem>
                  </List>
                </Paper>
              )}

              <TextField
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                label="Confirmar Contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repite tu contraseña"
                required
                fullWidth
                autoComplete="new-password"
                inputProps={{ minLength: 6 }}
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1 }}>🔒</Typography>,
                }}
                aria-required="true"
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                startIcon={<PersonAddIcon />}
                aria-label={loading ? 'Creando cuenta, por favor espera' : 'Crear cuenta'}
              >
                {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
              </Button>
            </Stack>

            {/* Footer */}
            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                ¿Ya tienes cuenta?{' '}
                <Link href="/login" passHref legacyBehavior>
                  <Typography
                    component="a"
                    variant="body2"
                    sx={{
                      color: 'primary.main',
                      textDecoration: 'none',
                      fontWeight: 600,
                      '&:hover': { textDecoration: 'underline' },
                    }}
                    aria-label="Ir a página de inicio de sesión"
                  >
                    Inicia sesión aquí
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

export default Registro;
