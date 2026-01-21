import { useState, useEffect, useContext } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  Box,
  Container,
  Typography,
  Button,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Badge,
  Paper,
  Chip,
  Stack,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  LocalShipping as ShippingIcon,
  Verified as VerifiedIcon,
  CardGiftcard as PromoIcon,
  Notifications as NotifIcon,
  Settings as SettingsIcon,
  Inventory as InventoryIcon,
} from '@mui/icons-material';
import Header from '../componentes/Header';
import LoadingSpinner from '../componentes/LoadingSpinner';
import { UserContext } from '../contextoCarrito/usuarioContexto';
import { NotificacionesContext } from '../contextoCarrito/notificacionesContexto';
import { getNotificaciones, marcarNotificacionLeida } from '../services/api';
import { toast } from 'react-toastify';

const Notificaciones = () => {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useContext(UserContext);
  const { notificaciones: notificacionesContext, marcarComoLeida: marcarComoLeidaContext, cargarNotificaciones } = useContext(NotificacionesContext);
  const [filtro, setFiltro] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [notificaciones, setNotificaciones] = useState([]);

  useEffect(() => {
    if (!notificacionesContext) return;

    const notificacionesMapeadas = notificacionesContext.map(notif => ({
      id: notif._id || notif.id,
      tipo: 'pedido',
      titulo: 'Actualización de pedido',
      mensaje: notif.mensaje,
      fecha: new Date(notif.fechaAlta),
      leida: notif.leida,
      icono: 'pedido'
    }));

    setNotificaciones(notificacionesMapeadas);
    setIsLoading(false);
  }, [notificacionesContext]);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !user) {
      router.push('/login');
      return;
    }

    cargarNotificaciones();
  }, [isAuthenticated, user, authLoading, router, cargarNotificaciones]);

  const marcarComoLeida = (id) => {

    marcarNotificacionLeida(id)
      .then(() => {
        console.log('✅ Notificación marcada como leída:', id);
        marcarComoLeidaContext(id);

        setNotificaciones(
          notificaciones.map((notif) =>
            notif.id === id ? { ...notif, leida: true } : notif
          )
        );
      })
      .catch(error => {
        console.error('❌ Error al marcar notificación como leída:', error);
        toast.error('Error al actualizar la notificación');
      });
  };

  const marcarTodasComoLeidas = () => {
 
    const noLeidas = notificaciones.filter(n => !n.leida);
    
    Promise.all(noLeidas.map(notif => marcarNotificacionLeida(notif.id)))
      .then(() => {
        console.log('✅ Todas las notificaciones marcadas como leídas');
        setNotificaciones(notificaciones.map((notif) => ({ ...notif, leida: true })));
     
        noLeidas.forEach(notif => marcarComoLeidaContext(notif.id));
        toast.success('Todas las notificaciones marcadas como leídas');
      })
      .catch(error => {
        console.error('❌ Error al marcar todas como leídas:', error);
        toast.error('Error al actualizar las notificaciones');
      });
  };

  const eliminarNotificacion = (id) => {
    setNotificaciones(notificaciones.filter((notif) => notif.id !== id));
    toast.info('Notificación ocultada');
  };

  const irAPedido = (notif) => {
    const rutaBase = user.tipo === 'VENDEDOR' ? '/vendedor/pedidos' : '/comprador/pedidos';
    router.push(rutaBase);
  };

  const formatearFecha = (fecha) => {
    const ahora = new Date();
    const diff = ahora - fecha;
    const minutos = Math.floor(diff / 60000);
    const horas = Math.floor(diff / 3600000);
    const dias = Math.floor(diff / 86400000);

    if (minutos < 60) return `Hace ${minutos} minuto${minutos !== 1 ? 's' : ''}`;
    if (horas < 24) return `Hace ${horas} hora${horas !== 1 ? 's' : ''}`;
    if (dias < 7) return `Hace ${dias} día${dias !== 1 ? 's' : ''}`;
    
    return fecha.toLocaleDateString('es-AR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getIconComponent = (tipo) => {
    const iconMap = {
      pedido: <InventoryIcon />,
      envio: <ShippingIcon />,
      entregado: <VerifiedIcon />,
      promocion: <PromoIcon />,
      stock: <NotifIcon />,
      sistema: <SettingsIcon />,
    };
    return iconMap[tipo] || <NotifIcon />;
  };

  const getIconColor = (tipo) => {
    const colorMap = {
      pedido: 'primary',
      envio: 'info',
      entregado: 'success',
      promocion: 'secondary',
      stock: 'warning',
      sistema: 'default',
    };
    return colorMap[tipo] || 'default';
  };

  const notificacionesFiltradas = notificaciones.filter((notif) => {
    if (filtro === 1) return !notif.leida;
    return true;
  });

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  // Mostrar loading mientras carga
  if (authLoading || isLoading) {
    return (
      <>
        <Head>
          <title>Notificaciones - Tienda Sol</title>
        </Head>
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
          <Header />
          <LoadingSpinner />
        </Box>
      </>
    );
  }

  // Mostrar error si hay
  if (error) {
    return (
      <>
        <Head>
          <title>Notificaciones - Tienda Sol</title>
        </Head>
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
          <Header />
          <Container maxWidth="md" sx={{ py: 4 }}>
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
              <Typography variant="h1" fontSize={64}>⚠️</Typography>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Error al cargar notificaciones
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {error}
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => window.location.reload()}
              >
                Reintentar
              </Button>
            </Paper>
          </Container>
        </Box>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Notificaciones - Tienda Sol</title>
        <meta name="description" content="Revisa tus notificaciones y novedades" />
      </Head>

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Header />

        <Container maxWidth="md" sx={{ py: 4 }}>
          <Paper sx={{ borderRadius: 3 }}>
            {/* Header */}
            <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider' }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={2}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="h5" component="h1" fontWeight={600}>
                    Notificaciones
                  </Typography>
                  {noLeidas > 0 && (
                    <Badge badgeContent={noLeidas} color="error" max={99}>
                      <Box sx={{ width: 24 }} />
                    </Badge>
                  )}
                </Stack>

                {noLeidas > 0 && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<CheckIcon />}
                    onClick={marcarTodasComoLeidas}
                  >
                    Marcar todas como leídas
                  </Button>
                )}
              </Stack>
            </Box>

            {/* Tabs */}
            <Tabs
              value={filtro}
              onChange={(e, newValue) => setFiltro(newValue)}
              variant="fullWidth"
              sx={{ borderBottom: 1, borderColor: 'divider' }}
            >
              <Tab label={`Todas (${notificaciones.length})`} />
              <Tab
                label={
                  <Badge badgeContent={noLeidas} color="error">
                    No leídas
                  </Badge>
                }
              />
            </Tabs>

            {/* Lista de Notificaciones */}
            {notificacionesFiltradas.length === 0 ? (
              <Box sx={{ p: 6, textAlign: 'center' }}>
                <Typography variant="h1" fontSize={64}>🔔</Typography>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  No hay notificaciones
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {filtro === 1
                    ? '¡Genial! Estás al día con todas tus notificaciones.'
                    : 'Cuando recibas notificaciones, aparecerán aquí.'}
                </Typography>
              </Box>
            ) : (
              <List disablePadding>
                {notificacionesFiltradas.map((notif, index) => (
                  <ListItem
                    key={notif.id}
                    divider={index < notificacionesFiltradas.length - 1}
                    sx={{
                      bgcolor: notif.leida ? 'transparent' : 'action.hover',
                      cursor: 'pointer',
                      '&:hover': {
                        bgcolor: notif.leida ? 'action.hover' : 'action.selected',
                      },
                      transition: 'background-color 0.2s',
                      py: 2,
                    }}
                    onClick={() => {
                      if (!notif.leida) marcarComoLeida(notif.id);
                      irAPedido(notif);
                    }}
                    secondaryAction={
                      <IconButton
                        edge="end"
                        onClick={(e) => {
                          e.stopPropagation();
                          eliminarNotificacion(notif.id);
                        }}
                        aria-label="Eliminar notificación"
                      >
                        <DeleteIcon />
                      </IconButton>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: `${getIconColor(notif.tipo)}.main` }}>
                        {getIconComponent(notif.tipo)}
                      </Avatar>
                    </ListItemAvatar>

                    <ListItemText
                      primary={
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <Typography variant="body1" fontWeight={notif.leida ? 400 : 600}>
                            {notif.titulo}
                          </Typography>
                          {!notif.leida && (
                            <Chip
                              label="Nuevo"
                              size="small"
                              color="primary"
                              sx={{ height: 20, fontSize: '0.7rem' }}
                            />
                          )}
                        </Stack>
                      }
                      secondary={
                        <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                          <Typography variant="body2" color="text.secondary">
                            {notif.mensaje}
                          </Typography>
                          <Typography variant="caption" color="text.disabled">
                            {formatearFecha(notif.fecha)}
                          </Typography>
                        </Stack>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </Paper>
        </Container>
      </Box>
    </>
  );
};

export default Notificaciones;
