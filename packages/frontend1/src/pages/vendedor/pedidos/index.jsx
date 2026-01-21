// src/pages/vendedor/pedidos/index.jsx

import { useState, useEffect, useContext } from 'react';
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
  Select,
  MenuItem,
  Chip,
  Button 
} from "@mui/material";
import Header from '../../../componentes/Header.jsx';
import { UserContext } from '../../../contextoCarrito/usuarioContexto.js';
import { getPedidosVendedor, updatePedidoEstado } from '../../../services/api.js';
import { useRouter } from 'next/router';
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

export default function PedidosVendedorPage() {
  const { user, isAuthenticated, loading } = useContext(UserContext);
  const [pedidos, setPedidos] = useState([]);
  const router = useRouter();

  useEffect(() => {
    if (loading) return; 

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (user?.tipo !== "VENDEDOR") {
      toast.error("No tienes permisos para ver esta página");
      router.push('/');
      return;
    }

    getPedidosVendedor()
      .then(data => {
        setPedidos(data.data || []);
      })
      .catch(() => toast.error("Error obteniendo los pedidos"));

  }, [isAuthenticated, user, loading, router]); 

  const handleChangeEstado = (pedidoId, nuevoEstado) => {
    updatePedidoEstado(pedidoId, { estado: nuevoEstado })
      .then((pedidoActualizado) => { 
        toast.success("Estado actualizado");
        setPedidos(p =>
          p.map(pedido =>
            pedido._id === pedidoId ? pedidoActualizado : pedido
          )
        );
      })
      .catch(() => toast.error("Error al actualizar el estado"));
  };

  if (loading) return <Header />; 

  return (
    <>
      <Header />

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Pedidos Recibidos
        </Typography>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Comprador</TableCell>
                <TableCell>Items</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Cambiar Estado</TableCell>
                <TableCell align="right">Acciones</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {pedidos.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No tienes pedidos aún.
                  </TableCell>
                </TableRow>
              ) : pedidos.map(pedido => (
                <TableRow key={pedido._id}>
                  <TableCell>
                    <Typography>{pedido.comprador.nombre}</Typography>
                  </TableCell>

                  <TableCell>
                    {pedido.items.map(item => (
                      <Typography key={item.producto._id}>
                        {item.cantidad} × {item.producto.titulo}
                      </Typography>
                    ))}
                  </TableCell>

                  <TableCell align="right">${pedido.total.toLocaleString('es-AR')}</TableCell>

                  <TableCell align="center">
                    <Chip label={pedido.estado} color={estadoColor(pedido.estado)} />
                  </TableCell>

                  <TableCell align="center">
                    <Select
                      size="small"
                      value={pedido.estado}
                      disabled={['ENTREGADO', 'CANCELADO'].includes(pedido.estado)}
                      onChange={e => handleChangeEstado(pedido._id, e.target.value)}
                    >
                      <MenuItem value="PENDIENTE" disabled>Pendiente</MenuItem>
                      <MenuItem value="CONFIRMADO">Confirmado</MenuItem>
                      <MenuItem value="EN_PREPARACION">En preparación</MenuItem>
                      <MenuItem value="ENVIADO">Enviado</MenuItem>
                      <MenuItem value="ENTREGADO">Entregado</MenuItem>
                      <MenuItem value="CANCELADO">Cancelado</MenuItem>
                    </Select>
                  </TableCell>
                  <TableCell align="right">
                    <Link href={`/vendedor/pedidos/${pedido._id}`} passHref>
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
      </Container>
    </>
  );
}