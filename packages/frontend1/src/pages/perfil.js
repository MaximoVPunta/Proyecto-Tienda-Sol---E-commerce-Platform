import { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  Divider,
  Avatar,
  Chip,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Alert,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Logout as LogoutIcon,
  SwapHoriz as SwapIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import Header from '../componentes/Header';
import { UserContext } from '../contextoCarrito/usuarioContexto';
import ConfirmModalMUI from '../componentes/ConfirmModalMUI';

const Perfil = () => {
  const router = useRouter();
  const { user, isAuthenticated, logout, cambiarRol, agregarRol, actualizarPerfil, eliminarMetodoPago, recargarPerfil } = useContext(UserContext);
  const [editando, setEditando] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: ''
  });
  const [errores, setErrores] = useState({
    nombre: '',
    email: '',
    telefono: ''
  });
  const [modalEliminar, setModalEliminar] = useState({ isOpen: false, metodoId: null });
  const [modalCambiarRol, setModalCambiarRol] = useState({ isOpen: false, nuevoRol: null });
  const [modalAgregarRol, setModalAgregarRol] = useState({ isOpen: false, nuevoRol: null });
  const [modalLogout, setModalLogout] = useState(false);
  const [mensajeRol, setMensajeRol] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      // Recargar perfil desde el backend para obtener datos frescos (incluyendo métodos de pago)
      recargarPerfil();
      
      console.log('👤 Estado del usuario en perfil:', {
        user,
        roles: user?.roles,
        rolActivo: user?.rolActivo,
        tipo: user?.tipo
      });
      
      setFormData({
        nombre: user.nombre,
        email: user.email,
        telefono: user.telefono
      });
    }
  }, [isAuthenticated, router]);

  // Validaciones
  const validarNombre = (valor) => {
    if (!valor.trim()) return 'El nombre es requerido';
    if (valor.length < 3) return 'El nombre debe tener al menos 3 caracteres';
    if (valor.length > 100) return 'El nombre no puede exceder 100 caracteres';
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(valor)) {
      return 'El nombre solo puede contener letras y espacios';
    }
    return '';
  };

  const validarEmail = (valor) => {
    if (!valor.trim()) return 'El email es requerido';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(valor)) {
      return 'Email inválido';
    }
    return '';
  };

  const validarTelefono = (valor) => {
    if (!valor.trim()) return 'El teléfono es requerido';
    // Formato argentino: +54 11 1234-5678 o 11 1234-5678 o 1112345678
    const telefonoRegex = /^(\+?54\s?)?(\d{2,4})\s?(\d{4})-?(\d{4})$/;
    if (!telefonoRegex.test(valor.replace(/\s/g, ''))) {
      return 'Formato: 11 1234-5678';
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData({
      ...formData,
      [name]: value
    });

    // Validar en tiempo real
    let error = '';
    switch (name) {
      case 'nombre':
        error = validarNombre(value);
        break;
      case 'email':
        error = validarEmail(value);
        break;
      case 'telefono':
        error = validarTelefono(value);
        break;
    }

    setErrores({
      ...errores,
      [name]: error
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validar todos los campos
    const errorNombre = validarNombre(formData.nombre);
    const errorEmail = validarEmail(formData.email);
    const errorTelefono = validarTelefono(formData.telefono);

    setErrores({
      nombre: errorNombre,
      email: errorEmail,
      telefono: errorTelefono
    });

    // Si hay errores, no continuar
    if (errorNombre || errorEmail || errorTelefono) {
      return;
    }
    
    actualizarPerfil(formData);
    setEditando(false);
  };

  const handleCambiarRol = (nuevoRol) => {
    const roles = user.roles || [user.tipo];
    
    console.log('🔍 Verificando roles antes de cambiar:', { roles, nuevoRol, user });
    
    // Si no tiene el rol, debe agregarlo primero
    if (!roles.includes(nuevoRol)) {
      console.log('➕ Usuario no tiene el rol, abriendo modal para agregar');
      setModalAgregarRol({ isOpen: true, nuevoRol });
    } else {
      // Si ya tiene el rol, solo cambiar el activo
      console.log('🔄 Usuario ya tiene el rol, abriendo modal para cambiar activo');
      setModalCambiarRol({ isOpen: true, nuevoRol });
    }
  };

  const confirmarAgregarRol = () => {
    const nuevoRol = modalAgregarRol.nuevoRol;
    setModalAgregarRol({ isOpen: false, nuevoRol: null });
    
    console.log('➕ Agregando rol:', nuevoRol);
    
    agregarRol(nuevoRol)
      .then(resultado => {
        console.log('✅ Resultado de agregar rol:', resultado);
        if (resultado.success) {
          setMensajeRol({ tipo: 'success', texto: `¡Rol ${nuevoRol} agregado exitosamente! Ahora eres COMPRADOR y VENDEDOR.` });
          setTimeout(() => setMensajeRol({ tipo: '', texto: '' }), 5000);
        } else {
          setMensajeRol({ tipo: 'error', texto: resultado.error });
          setTimeout(() => setMensajeRol({ tipo: '', texto: '' }), 5000);
        }
      })
      .catch(error => {
        console.error('❌ Error al agregar rol:', error);
        const errorMsg = error.response?.data?.error || error.message || 'Error al agregar rol';
        setMensajeRol({ tipo: 'error', texto: errorMsg });
        setTimeout(() => setMensajeRol({ tipo: '', texto: '' }), 5000);
      });
  };

  const confirmarCambiarRol = () => {
    const nuevoRol = modalCambiarRol.nuevoRol;
    setModalCambiarRol({ isOpen: false, nuevoRol: null });
    
    cambiarRol(nuevoRol)
      .then(resultado => {
        if (resultado.success) {
          setMensajeRol({ tipo: 'success', texto: `Rol cambiado a ${nuevoRol} exitosamente.` });
          setTimeout(() => setMensajeRol({ tipo: '', texto: '' }), 3000);
        } else {
          setMensajeRol({ tipo: 'error', texto: resultado.error });
          setTimeout(() => setMensajeRol({ tipo: '', texto: '' }), 5000);
        }
      })
      .catch(error => {
        setMensajeRol({ tipo: 'error', texto: error.message || 'Error al cambiar rol' });
        setTimeout(() => setMensajeRol({ tipo: '', texto: '' }), 5000);
      });
  };

  const handleEliminarMetodo = (metodoId) => {
    setModalEliminar({ isOpen: true, metodoId });
  };

  const confirmarEliminarMetodo = () => {
    eliminarMetodoPago(modalEliminar.metodoId);
    setModalEliminar({ isOpen: false, metodoId: null });
  };

  const handleLogout = () => {
    setModalLogout(true);
  };

  const confirmarLogout = () => {
    logout();
    router.push('/');
  };

  if (!user) return null;

  return (
    <>
      <Head>
        <title>Mi Perfil - Tienda Sol</title>
      </Head>

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Header />

        <Container maxWidth="md" sx={{ py: 4 }}>
          <Stack spacing={3}>
            {/* Header */}
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    sx={{
                      width: 64,
                      height: 64,
                      bgcolor: 'primary.main',
                      fontSize: '1.5rem',
                      fontWeight: 700,
                    }}
                  >
                    {user.nombre.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="h5" component="h1" fontWeight={600}>
                      {user.nombre}
                    </Typography>
                    <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
                      <Chip
                        label={user.rolActivo === 'COMPRADOR' ? '🛒 Comprador' : '🏪 Vendedor'}
                        color="primary"
                        size="small"
                      />
                      {user.roles && user.roles.length > 1 && (
                        <Chip
                          label={`+${user.roles.length - 1} rol${user.roles.length > 2 ? 'es' : ''}`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Stack>
                  </Box>
                </Stack>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                >
                  Cerrar Sesión
                </Button>
              </Stack>
            </Paper>

            {/* Información Personal */}
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" fontWeight={600}>
                  👤 Información Personal
                </Typography>
                {!editando && (
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => setEditando(true)}
                  >
                    Editar
                  </Button>
                )}
              </Stack>

              {editando ? (
                <Stack component="form" spacing={2} onSubmit={handleSubmit}>
                  <TextField
                    fullWidth
                    label="Nombre Completo"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                    error={!!errores.nombre}
                    helperText={errores.nombre}
                  />
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    error={!!errores.email}
                    helperText={errores.email}
                  />
                  <TextField
                    fullWidth
                    label="Teléfono"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    required
                    error={!!errores.telefono}
                    helperText={errores.telefono || 'Formato: 11 1234-5678'}
                  />
                  <Stack direction="row" spacing={2}>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<SaveIcon />}
                    >
                      Guardar
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CancelIcon />}
                      onClick={() => {
                        setEditando(false);
                        setFormData({
                          nombre: user.nombre,
                          email: user.email,
                          telefono: user.telefono
                        });
                        setErrores({ nombre: '', email: '', telefono: '' });
                      }}
                    >
                      Cancelar
                    </Button>
                  </Stack>
                </Stack>
              ) : (
                <List disablePadding>
                  <ListItem disableGutters>
                    <ListItemText
                      primary="Nombre"
                      secondary={user.nombre}
                    />
                  </ListItem>
                  <Divider />
                  <ListItem disableGutters>
                    <ListItemText
                      primary="Email"
                      secondary={user.email}
                    />
                  </ListItem>
                  <Divider />
                  <ListItem disableGutters>
                    <ListItemText
                      primary="Teléfono"
                      secondary={user.telefono}
                    />
                  </ListItem>
                </List>
              )}
            </Paper>

            {/* Cambiar Rol */}
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                🔄 Gestión de Roles
              </Typography>
              
              {mensajeRol.texto && (
                <Alert severity={mensajeRol.tipo} sx={{ mb: 2 }}>
                  {mensajeRol.texto}
                </Alert>
              )}

              {(() => {
                const roles = user.roles || [user.tipo];
                const rolActivo = user.rolActivo || user.tipo;
                const tieneAmbosRoles = roles.length > 1;

                if (tieneAmbosRoles) {
                  return (
                    <>
                      <Alert severity="success" sx={{ mb: 2 }}>
                        ✨ Tienes ambos roles: puedes cambiar entre Comprador y Vendedor en cualquier momento
                      </Alert>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Rol activo: <strong>{rolActivo === 'COMPRADOR' ? '🛒 Comprador' : '🏪 Vendedor'}</strong>
                      </Typography>
                      <Stack direction="row" spacing={2}>
                        <Button
                          variant={rolActivo === 'COMPRADOR' ? 'contained' : 'outlined'}
                          disabled={rolActivo === 'COMPRADOR'}
                          onClick={() => handleCambiarRol('COMPRADOR')}
                          startIcon={<SwapIcon />}
                          fullWidth
                        >
                          🛒 Cambiar a Comprador
                        </Button>
                        <Button
                          variant={rolActivo === 'VENDEDOR' ? 'contained' : 'outlined'}
                          disabled={rolActivo === 'VENDEDOR'}
                          onClick={() => handleCambiarRol('VENDEDOR')}
                          startIcon={<SwapIcon />}
                          fullWidth
                        >
                          🏪 Cambiar a Vendedor
                        </Button>
                      </Stack>
                    </>
                  );
                } else {
                  const esComprador = rolActivo === 'COMPRADOR';
                  return (
                    <>
                      <Alert severity="info" sx={{ mb: 2 }}>
                        {esComprador 
                          ? '¿Quieres vender productos? Conviértete también en Vendedor manteniendo tu cuenta actual.'
                          : '¿Quieres comprar productos? Puedes agregar el rol de Comprador a tu cuenta.'
                        }
                      </Alert>
                      <Button
                        variant="contained"
                        onClick={() => handleCambiarRol(esComprador ? 'VENDEDOR' : 'COMPRADOR')}
                        startIcon={<SwapIcon />}
                        fullWidth
                      >
                        {esComprador ? '🏪 Convertirse en Vendedor' : '🛒 Convertirse en Comprador'}
                      </Button>
                    </>
                  );
                }
              })()}
            </Paper>

            {/* Métodos de Pago */}
            {user.metodosPago && user.metodosPago.length > 0 && (
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  💳 Métodos de Pago Guardados
                </Typography>
                <List>
                  {user.metodosPago.map((metodo, index) => (
                    <div key={index}>
                      <ListItem>
                        <ListItemText
                          primary={
                            <Typography variant="body1" fontWeight={600}>
                              {metodo.tipo === 'CREDITO' ? '💳 Tarjeta de Crédito' : '💳 Tarjeta de Débito'}
                            </Typography>
                          }
                          secondary={
                            <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                              <Typography variant="body2" color="text.secondary">
                                **** **** **** {metodo.ultimos4Digitos}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Titular: {metodo.titular}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Vencimiento: {metodo.vencimiento}
                              </Typography>
                            </Stack>
                          }
                        />
                        <ListItemSecondaryAction>
                          <IconButton
                            edge="end"
                            color="error"
                            onClick={() => handleEliminarMetodo(index)}
                            aria-label="Eliminar tarjeta"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                      {index < user.metodosPago.length - 1 && <Divider />}
                    </div>
                  ))}
                </List>
              </Paper>
            )}
            {/* Panel de Comprador */}
            {user.tipo === 'COMPRADOR' && (
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  🛒 Panel de Comprador
                </Typography>
                <Stack spacing={1}>
                  <Link href="comprador/pedidos" passHref >
                    <Button component="a" variant="outlined" fullWidth>
                      Ver mis pedidos
                    </Button>
                  </Link>
                </Stack>
              </Paper>
            )}
            {/* Enlaces adicionales */}
            {user.tipo === 'VENDEDOR' && (
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  🏪 Panel de Vendedor
                </Typography>
                <Stack spacing={1}>
                  <Link href="/vendedor/productos" passHref >
                    <Button component="a" variant="outlined" fullWidth>
                      Ver mis productos
                    </Button>
                  </Link>
                  <Link href="/vendedor/agregar-producto" passHref>
                    <Button component="a" variant="outlined" fullWidth>
                      Agregar nuevo producto
                    </Button>
                  </Link>
                  <Link href="/vendedor/pedidos" passHref >
                    <Button component="a" variant="outlined" fullWidth>
                      Administrar pedidos
                    </Button>
                  </Link>
                </Stack>
              </Paper>
            )}
          </Stack>
        </Container>
      </Box>

      {/* Modales */}
      <ConfirmModalMUI
        isOpen={modalEliminar.isOpen}
        onClose={() => setModalEliminar({ isOpen: false, metodoId: null })}
        onConfirm={confirmarEliminarMetodo}
        title="¿Eliminar método de pago?"
        message="Esta acción no se puede deshacer"
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
      />

      <ConfirmModalMUI
        isOpen={modalCambiarRol.isOpen}
        onClose={() => setModalCambiarRol({ isOpen: false, nuevoRol: null })}
        onConfirm={confirmarCambiarRol}
        title={`¿Cambiar rol activo a ${modalCambiarRol.nuevoRol}?`}
        message="Tu otro rol seguirá disponible. Puedes cambiar entre roles cuando quieras."
        confirmText="Cambiar"
        cancelText="Cancelar"
        variant="info"
      />

      <ConfirmModalMUI
        isOpen={modalAgregarRol.isOpen}
        onClose={() => setModalAgregarRol({ isOpen: false, nuevoRol: null })}
        onConfirm={confirmarAgregarRol}
        title={`¿Convertirse en ${modalAgregarRol.nuevoRol}?`}
        message={`Se agregará el rol de ${modalAgregarRol.nuevoRol} a tu cuenta. Mantendrás tu ID de usuario y podrás cambiar entre roles.`}
        confirmText="Agregar Rol"
        cancelText="Cancelar"
        variant="success"
      />

      <ConfirmModalMUI
        isOpen={modalLogout}
        onClose={() => setModalLogout(false)}
        onConfirm={confirmarLogout}
        title="¿Cerrar sesión?"
        message="Tendrás que iniciar sesión nuevamente"
        confirmText="Cerrar Sesión"
        cancelText="Cancelar"
        variant="warning"
      />
    </>
  );
};

export default Perfil;
