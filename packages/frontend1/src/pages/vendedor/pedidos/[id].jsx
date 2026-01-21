// src/pages/vendedor/pedidos/[id].jsx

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
import { getPedidoByIdVendedor } from '../../../services/api.js'; // <-- API Correcta
import { toast } from 'react-toastify';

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

export default function PedidoDetalleVendedor() {
  const { user, isAuthenticated, loading: authLoading } = useContext(UserContext);
  const [pedido, setPedido] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();
  const { id: pedidoId } = router.query;

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAuthenticated || user?.tipo !== 'VENDEDOR') {
      router.push('/login');
      return;
    }

    if (pedidoId) {
      setLoading(true);
      getPedidoByIdVendedor(pedidoId) 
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
          <Button onClick={() => router.push('/vendedor/pedidos')} sx={{ mt: 2 }}>
            Volver a Pedidos
          </Button>
        </Container>
      </>
    );
  }

  if (!pedido) return null; 

  const { direccionEntrega: dir, comprador } = pedido;
  const direccionCompleta = dir 
    ? `${dir.calle} ${dir.altura}${dir.piso ? `, ${dir.piso}` : ''}${dir.departamento ? ` ${dir.departamento}` : ''}`
    : 'No especificada';
  
  const ciudadCompleta = dir 
    ? `${dir.ciudad}, ${dir.provincia} (${dir.codigoPostal})` 
    : '';

  return (
    <>
      <Head>
        <title>Detalle Pedido #{pedido.numeroPedido || pedido._id.slice(-6)} - Tienda Sol</title>
      </Head>
      <Header />

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Button onClick={() => router.push('/vendedor/pedidos')} startIcon={'\u2190'}>
          Volver a Pedidos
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

        <Grid container spacing={3} sx={{ mt: 2 }}>
          {/* Columna Izquierda: Items y Dirección */}
          <Grid item xs={12} md={8}>
            <Stack spacing={3}>
              {/* Items */}
              <Paper sx={{ p: 3 }}>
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
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>Dirección de Envío</Typography>
                <Typography variant="body1" fontWeight={600}>{direccionCompleta}</Typography>
                <Typography variant="body2" color="text.secondary">{ciudadCompleta}</Typography>
              </Paper>

              {/* Info Comprador */}
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>Datos del Comprador</Typography>
                <Typography variant="body1" fontWeight={600}>{comprador.nombre}</Typography>
                <Typography variant="body2" color="text.secondary">{comprador.email}</Typography>
              </Paper>
            </Stack>
          </Grid>
          
          {/* Columna Derecha: Historial */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3 }}>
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
    </>
  );
}