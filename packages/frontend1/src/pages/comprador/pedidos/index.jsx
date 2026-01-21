// src/pages/comprador/pedidos/index.jsx

import { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  Box,
  Container,
  Typography,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
  Button,
  CircularProgress,
  Stack,
  Alert
} from "@mui/material";
import Header from '../../../componentes/Header.jsx';
import { UserContext } from '../../../contextoCarrito/usuarioContexto.js';
import { getPedidosByUsuario } from '../../../services/api.js';
import { toast } from 'react-toastify';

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

export default function MisPedidosPage() {
  const { user, isAuthenticated, loading: authLoading } = useContext(UserContext);
  const [pedidos, setPedidos] = useState([]); 
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return; 
    
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (user?.tipo === "VENDEDOR") {
      router.push('/');
      return;
    }

    setLoading(true);
    getPedidosByUsuario(user._id)
      .then(data => {
        setPedidos(data.data.data || []); 
      })
      .catch(() => toast.error("Error obteniendo tus pedidos"))
      .finally(() => setLoading(false));

  }, [isAuthenticated, user, authLoading, router]);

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

  return (
    <>
      <Head>
        <title>Mis Pedidos - Tienda Sol</title>
      </Head>
      <Header />

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight={700}>
          Mis Pedidos
        </Typography>

        {pedidos.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6">Aún no has realizado ningún pedido.</Typography>
            <Button variant="contained" sx={{ mt: 2 }} onClick={() => router.push('/')}>
              Empezar a comprar
            </Button>
          </Paper>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nº Pedido</TableCell>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell align="center">Estado</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {/* Ahora pedidos.map() funcionará porque 'pedidos' es un array */}
                {pedidos.map(pedido => (
                  <TableRow key={pedido._id}>
                    <TableCell>
                      <Typography fontWeight={600}>
                        #{pedido.numeroPedido || pedido._id.slice(-6)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {new Date(pedido.fechaCreacion || pedido.createdAt).toLocaleDateString('es-AR')}
                    </TableCell>
                    <TableCell>
                      {pedido.items.length} {pedido.items.length === 1 ? 'item' : 'items'}
                    </TableCell>
                    <TableCell align="right">
                      ${pedido.total.toLocaleString('es-AR')}
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={pedido.estado} color={estadoColor(pedido.estado)} size="small" />
                    </TableCell>
                    <TableCell align="right">
                      <Link href={`/comprador/pedidos/${pedido._id}`} passHref>
                        <Button component="a" variant="outlined" size="small">
                          Ver Detalle
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Container>
    </>
  );
}