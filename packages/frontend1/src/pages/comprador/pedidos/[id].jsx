// src/pages/comprador/pedidos/[id].jsx

import { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Chip,
  Button,
  CircularProgress,
  Stack,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
} from "@mui/material";
import Header from '../../../componentes/Header.jsx';
import { UserContext } from '../../../contextoCarrito/usuarioContexto.js';
import { getPedidoById, updatePedidoEstado } from '../../../services/api.js'; 
import { toast } from 'react-toastify';
import ConfirmModalMUI from '../../../componentes/ConfirmModalMUI.jsx';

// Colores estado
const estadoColor = (estado) => {
  switch (estado) {
    case 'PENDIENTE': return 'warning';
    case 'CONFIRMADO': return 'info';
    case 'EN_PREPARACION': return 'primary';
    case 'ENVIADO': return 'success';
    case 'ENTREGADO': return 'default';
    case 'CANCELADO': return 'error';
    default: return 'default';
  }
};

export default function PedidoDetalleComprador() {
  const { user, isAuthenticated, loading: authLoading } = useContext(UserContext);
  const [pedido, setPedido] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalCancel, setModalCancel] = useState(false);
  const router = useRouter();
  const { id: pedidoId } = router.query;

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (pedidoId && user?._id) {
      setLoading(true);
      getPedidoById(user._id, pedidoId)
        .then(data => {
          setPedido(data.data || data);
        })
        .catch((err) => {
          setError(err.response?.data?.error || "Error obteniendo el pedido");
          toast.error("Error al cargar el detalle del pedido");
        })
        .finally(() => setLoading(false));
    }
  }, [isAuthenticated, user, authLoading, pedidoId, router]);

  const handleCancelar = () => {
    setLoading(true);
    updatePedidoEstado(pedidoId, { estado: 'CANCELADO' })
      .then((pedidoActualizado) => {
        setPedido(pedidoActualizado);
        toast.success("Pedido cancelado exitosamente");
      })
      .catch((err) => {
        toast.error(err.response?.data?.error || "No se pudo cancelar el pedido");
      })
      .finally(() => {
        setLoading(false);
        setModalCancel(false);
      });
  };

  if (authLoading || loading) {
    return (
      <>
        <Header />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <Container sx={{ mt: 4 }}>
          <Alert severity="error">{error}</Alert>
          <Button onClick={() => router.push('/comprador/pedidos')} sx={{ mt: 2 }}>
            Volver a Mis Pedidos
          </Button>
        </Container>
      </>
    );
  }

  if (!pedido) return null;

  const { direccionEntrega: dir } = pedido;
  const direccionCompleta = dir 
    ? `${dir.calle} ${dir.altura}${dir.piso ? `, ${dir.piso}` : ''}${dir.departamento ? ` ${dir.departamento}` : ''}`
    : 'No especificada';
  
  const ciudadCompleta = dir 
    ? `${dir.ciudad}, ${dir.provincia} (${dir.codigoPostal})` 
    : '';

  const puedeCancelar = ['PENDIENTE', 'CONFIRMADO', 'EN_PREPARACION'].includes(pedido.estado);

  return (
    <>
      <Head>
        <title>Detalle Pedido #{pedido.numeroPedido || pedido._id.slice(-6)} - Tienda Sol</title>
      </Head>
      <Header />

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Button onClick={() => router.push('/comprador/pedidos')} startIcon={'\u2190'}>
          Volver a Mis Pedidos
        </Button>
        
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} sx={{ my: 2 }}>
          <Box>
            <Typography variant="h4" component="h1" fontWeight={700}>
              Detalle del Pedido
            </Typography>
            <Typography color="text.secondary">
              Nº #{pedido.numeroPedido || pedido._id.slice(-6)}
            </Typography>
          </Box>
          <Chip label={pedido.estado} color={estadoColor(pedido.estado)} sx={{ fontSize: '1rem', p: 2 }} />
        </Stack>
        
        {/* Botón de Cancelar */}
        {puedeCancelar && (
          <Alert
            severity="warning"
            action={
              <Button color="error" size="small" onClick={() => setModalCancel(true)}>
                Cancelar Pedido
              </Button>
            }
          >
            ¿Te arrepentiste? Puedes cancelar tu pedido mientras no haya sido enviado.
          </Alert>
        )}
        
        {pedido.estado === 'CANCELADO' && (
          <Alert severity="error">
            Este pedido fue cancelado.
          </Alert>
        )}
        
        {pedido.estado === 'ENVIADO' && (
          <Alert severity="info">
            Tu pedido ya fue enviado y no puede ser cancelado.
          </Alert>
        )}

        <Grid container spacing={3} sx={{ mt: 2 }}>
          {/* Columna Izquierda: Items y Dirección */}
          <Grid item xs={12} md={8} sx={{ width: '100%' }}>
            <Stack spacing={3}>
              {/* Items */}
              <Paper sx={{ p: 3, width: '100%' }}>
                <Typography variant="h6" gutterBottom>Productos</Typography>
                <List disablePadding>
                  {pedido.items.map((item) => (
                    <ListItem key={item._id} divider>
                      <ListItemText
                        primary={item.producto.titulo}
                        secondary={`Cantidad: ${item.cantidad} | Precio: $${item.precioUnitario.toLocaleString('es-AR')}`}
                      />
                      <Typography variant="body1" fontWeight={600}>
                        ${(item.cantidad * item.precioUnitario).toLocaleString('es-AR')}
                      </Typography>
                    </ListItem>
                  ))}
                  <ListItem>
                    <ListItemText primaryTypographyProps={{fontWeight: 600, variant: 'h6'}}>Total</ListItemText>
                    <Typography variant="h6" fontWeight={600}>
                      ${pedido.total.toLocaleString('es-AR')}
                    </Typography>
                  </ListItem>
                </List>
              </Paper>
              
              {/* Dirección */}
              <Paper sx={{ p: 3, width: '100%' }}>
                <Typography variant="h6" gutterBottom>Dirección de Envío</Typography>
                <Typography variant="body1" fontWeight={600}>{direccionCompleta}</Typography>
                <Typography variant="body2" color="text.secondary">{ciudadCompleta}</Typography>
              </Paper>
            </Stack>
          </Grid>
          
          {/* Columna Derecha: Historial */}
          <Grid item xs={12} md={4} sx={{ width: '100%' }}>
            <Paper sx={{ p: 3, width: '100%' }}>
              <Typography variant="h6" gutterBottom>Historial de Estado</Typography>
              <List dense>
                {pedido.historialEstados.map((h, index) => (
                  <ListItem key={index}>
                    <ListItemText
                      primary={
                        <Chip label={h.estado} color={estadoColor(h.estado)} size="small" />
                      }
                      secondary={
                        <>
                          <Typography component="span" variant="body2" color="text.primary">
                            {new Date(h.fecha).toLocaleString('es-AR')}
                          </Typography>
                          <br/>
                          <Typography component="span" variant="caption">
                            {h.motivo}
                          </Typography>
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>
        </Grid>
      </Container>
      
      {/* Modal de Confirmación */}
      <ConfirmModalMUI
        isOpen={modalCancel}
        onClose={() => setModalCancel(false)}
        onConfirm={handleCancelar}
        title="¿Cancelar Pedido?"
        message="Esta acción no se puede deshacer. El stock de los productos será devuelto al vendedor."
        confirmText="Sí, Cancelar"
        cancelText="No, volver"
        variant="danger"
      />
    </>
  );
}