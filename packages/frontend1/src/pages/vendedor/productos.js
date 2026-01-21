import { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Switch,
  Stack,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Avatar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Store as StoreIcon,
  Inventory as InventoryIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon,
  Warning as WarningIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import Header from '../../componentes/Header';
import { UserContext } from '../../contextoCarrito/usuarioContexto';
import { getProductsByVendedor, updateProduct, deleteProduct } from '../../services/api';
import toastService from '../../services/toastService';
import { useLoading } from '../../context/LoadingContext';
import ConfirmModalMUI from '../../componentes/ConfirmModalMUI';

const MisProductos = () => {
  const router = useRouter();
  const { user, isAuthenticated } = useContext(UserContext);
  const { showLoading, hideLoading } = useLoading();
  const [productos, setProductos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState(0); // 0: todos, 1: activos, 2: inactivos, 3: sin-stock
  const [modalEliminar, setModalEliminar] = useState({ isOpen: false, productoId: null, productoNombre: '' });

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'VENDEDOR') {
      router.push('/');
      return;
    }

    // Solo cargar si tenemos el ID del vendedor
    const vendedorId = user?._id || user?.id;
    
    if (!vendedorId) {
      console.warn('⚠️ [productos.js] Usuario sin ID, esperando...');
      return;
    }

    console.log('📦 [productos.js] Cargando productos del vendedor:', vendedorId);
    
    setIsLoading(true);
    setError(null);
    
    getProductsByVendedor(vendedorId)
      .then(productos => {
        console.log('✅ [productos.js] Productos cargados:', productos?.length || 0);
        setProductos(productos || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("❌ [productos.js] Error al cargar productos:", err);
        setError("No se pudieron cargar tus productos.");
        setIsLoading(false);
      });
  }, [isAuthenticated, user?._id, user?.id, user?.tipo, router]);

  const productosFiltrados = productos.filter(producto => {
    switch (filtro) {
      case 1: return producto.activo && producto.stock > 0;
      case 2: return !producto.activo;
      case 3: return producto.stock === 0;
      default: return true;
    }
  });

  const handleToggleActivo = (id) => {
    const producto = productos.find(p => p._id === id);
    if (!producto) return;

    const accion = producto.activo ? 'desactivando' : 'activando';
    showLoading(`Producto ${accion}...`);

    updateProduct(id, { activo: !producto.activo })
      .then(() => {
        hideLoading();
        setProductos(productos.map(p => 
          p._id === id ? { ...p, activo: !p.activo } : p
        ));
        toastService.success(
          producto.activo 
            ? 'Producto desactivado exitosamente' 
            : 'Producto activado exitosamente'
        );
      })
      .catch(err => {
        console.error("Error al actualizar producto:", err);
        hideLoading();
        toastService.error("No se pudo actualizar el producto");
      });
  };

  const handleEliminar = (id) => {
    const producto = productos.find(p => p._id === id);
    if (!producto) return;
    
    setModalEliminar({ 
      isOpen: true, 
      productoId: id, 
      productoNombre: producto.titulo 
    });
  };

  const confirmarEliminar = () => {
    const { productoId } = modalEliminar;
    
    showLoading('Eliminando producto...');
    setModalEliminar({ isOpen: false, productoId: null, productoNombre: '' });

    deleteProduct(productoId)
      .then(() => {
        hideLoading();
        setProductos(productos.filter(p => p._id !== productoId));
        toastService.success('Producto eliminado exitosamente');
      })
      .catch(err => {
        console.error("Error al eliminar producto:", err);
        hideLoading();
        toastService.error("No se pudo eliminar el producto");
      });
  };

  const estadisticas = {
    total: productos.length,
    activos: productos.filter(p => p.activo && p.stock > 0).length,
    inactivos: productos.filter(p => !p.activo).length,
    sinStock: productos.filter(p => p.stock === 0).length,
    totalVentas: productos.reduce((sum, p) => sum + (p.cantidadVendida || 0), 0)
  };

  if (!user || user.tipo !== 'VENDEDOR') return null;

  if (isLoading) {
    return (
      <>
        <Head>
          <title>Mis Productos - Vendedor - Tienda Sol</title>
        </Head>
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
          <Header />
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
              <Stack alignItems="center" spacing={2}>
                <CircularProgress size={60} />
                <Typography variant="h6" color="text.secondary">
                  Cargando tus productos...
                </Typography>
              </Stack>
            </Box>
          </Container>
        </Box>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Mis Productos - Tienda Sol</title>
      </Head>

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Header />

        <Container maxWidth="lg" sx={{ py: 4, px: { xs: 2, sm: 3 } }}>
          {/* Header */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                <StoreIcon />
              </Avatar>
              <Typography variant="h4" component="h1" fontWeight={700}>
                Mis Productos
              </Typography>
            </Stack>

            <Link href="/vendedor/agregar-producto" passHref legacyBehavior>
              <Button
                component="a"
                variant="contained"
                size="large"
                startIcon={<AddIcon />}
              >
                Agregar Producto
              </Button>
            </Link>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Estadísticas */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 4 }}>
            <Box sx={{ flex: { xs: '1 1 calc(50% - 8px)', md: '1 1 calc(25% - 12px)' }, minWidth: { xs: 'calc(50% - 8px)', md: 'calc(25% - 12px)' } }}>
              <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                <Avatar sx={{ bgcolor: 'primary.light', mx: 'auto', mb: 1 }}>
                  <InventoryIcon color="primary" />
                </Avatar>
                <Typography variant="h4" fontWeight={700}>
                  {estadisticas.total}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Productos
                </Typography>
              </Paper>
            </Box>

            <Box sx={{ flex: { xs: '1 1 calc(50% - 8px)', md: '1 1 calc(25% - 12px)' }, minWidth: { xs: 'calc(50% - 8px)', md: 'calc(25% - 12px)' } }}>
              <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                <Avatar sx={{ bgcolor: 'success.light', mx: 'auto', mb: 1 }}>
                  <ActiveIcon color="success" />
                </Avatar>
                <Typography variant="h4" fontWeight={700} color="success.main">
                  {estadisticas.activos}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Activos
                </Typography>
              </Paper>
            </Box>

            <Box sx={{ flex: { xs: '1 1 calc(50% - 8px)', md: '1 1 calc(25% - 12px)' }, minWidth: { xs: 'calc(50% - 8px)', md: 'calc(25% - 12px)' } }}>
              <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                <Avatar sx={{ bgcolor: 'warning.light', mx: 'auto', mb: 1 }}>
                  <WarningIcon color="warning" />
                </Avatar>
                <Typography variant="h4" fontWeight={700} color="warning.main">
                  {estadisticas.sinStock}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Sin Stock
                </Typography>
              </Paper>
            </Box>

            <Box sx={{ flex: { xs: '1 1 calc(50% - 8px)', md: '1 1 calc(25% - 12px)' }, minWidth: { xs: 'calc(50% - 8px)', md: 'calc(25% - 12px)' } }}>
              <Paper sx={{ p: 2, textAlign: 'center', borderRadius: 2, height: '100%' }}>
                <Avatar sx={{ bgcolor: 'info.light', mx: 'auto', mb: 1 }}>
                  <TrendingIcon color="info" />
                </Avatar>
                <Typography variant="h4" fontWeight={700} color="info.main">
                  {estadisticas.totalVentas}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total Ventas
                </Typography>
              </Paper>
            </Box>
          </Box>

          {/* Filtros con Tabs */}
          <Paper sx={{ mb: 3, borderRadius: 2 }}>
            <Tabs
              value={filtro}
              onChange={(e, newValue) => setFiltro(newValue)}
              variant="fullWidth"
            >
              <Tab label={`Todos (${productos.length})`} />
              <Tab label={`Activos (${estadisticas.activos})`} />
              <Tab label={`Inactivos (${estadisticas.inactivos})`} />
              <Tab label={`Sin Stock (${estadisticas.sinStock})`} />
            </Tabs>
          </Paper>

          {/* Lista de Productos */}
          {productosFiltrados.length === 0 ? (
            <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
              <Typography variant="h1" fontSize={64}>📦</Typography>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                No hay productos
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {filtro === 0 
                  ? 'Comienza agregando tu primer producto'
                  : `No hay productos en esta categoría`
                }
              </Typography>
              {filtro === 0 && (
                <Link href="/vendedor/agregar-producto" passHref legacyBehavior>
                  <Button
                    component="a"
                    variant="contained"
                    size="large"
                    startIcon={<AddIcon />}
                    sx={{ mt: 2 }}
                  >
                    Agregar Producto
                  </Button>
                </Link>
              )}
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {productosFiltrados.map(producto => (
                <Grid item xs={12} sm={6} md={4} key={producto._id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                    {!producto.activo && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          bgcolor: 'rgba(0, 0, 0, 0.7)',
                          zIndex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Chip
                          label="DESACTIVADO"
                          color="error"
                          size="large"
                          sx={{ fontSize: '1rem', fontWeight: 700 }}
                        />
                      </Box>
                    )}

                    <CardMedia
                      component="img"
                      height="200"
                      image={producto.imagen || 'https://via.placeholder.com/300x200/FF6B35/FFFFFF?text=Sin+Imagen'}
                      alt={producto.titulo}
                      sx={{ objectFit: 'cover', bgcolor: 'grey.200' }}
                    />

                    <CardContent sx={{ flexGrow: 1 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1} sx={{ mb: 1 }}>
                        <Typography variant="h6" component="h3" fontWeight={600} sx={{ flexGrow: 1 }}>
                          {producto.titulo}
                        </Typography>
                        <Stack direction="row" spacing={0.5}>
                          <Chip
                            label={producto.activo ? 'Activo' : 'Inactivo'}
                            color={producto.activo ? 'success' : 'error'}
                            size="small"
                          />
                          {producto.stock === 0 && (
                            <Chip label="Sin Stock" color="warning" size="small" />
                          )}
                        </Stack>
                      </Stack>

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }} noWrap>
                        {producto.descripcion}
                      </Typography>

                      <Stack spacing={1}>
                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">
                            Precio:
                          </Typography>
                          <Typography variant="body1" fontWeight={600}>
                            ${producto.precio.toLocaleString('es-AR')}
                          </Typography>
                        </Stack>

                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">
                            Stock:
                          </Typography>
                          <Typography
                            variant="body1"
                            fontWeight={600}
                            color={producto.stock === 0 ? 'error.main' : producto.stock < 5 ? 'warning.main' : 'text.primary'}
                          >
                            {producto.stock} unidades
                          </Typography>
                        </Stack>

                        <Stack direction="row" justifyContent="space-between">
                          <Typography variant="body2" color="text.secondary">
                            Vendidos:
                          </Typography>
                          <Typography variant="body1" fontWeight={600}>
                            {producto.cantidadVendida || 0}
                          </Typography>
                        </Stack>
                      </Stack>

                      <Stack direction="row" spacing={0.5} sx={{ mt: 2, flexWrap: 'wrap' }}>
                        {producto.categorias.slice(0, 2).map(cat => (
                          <Chip key={cat} label={cat} size="small" variant="outlined" />
                        ))}
                        {producto.categorias.length > 2 && (
                          <Chip label={`+${producto.categorias.length - 2}`} size="small" variant="outlined" />
                        )}
                      </Stack>
                    </CardContent>

                    <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="body2" color="text.secondary">
                          {producto.activo ? 'Activo' : 'Inactivo'}
                        </Typography>
                        <Switch
                          checked={producto.activo}
                          onChange={() => handleToggleActivo(producto._id)}
                          color="primary"
                        />
                      </Stack>

                      <Stack direction="row" spacing={1}>
                        <Link href={`/vendedor/editar-producto/${producto._id}`} passHref legacyBehavior>
                          <IconButton component="a" size="small" color="primary">
                            <EditIcon />
                          </IconButton>
                        </Link>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleEliminar(producto._id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Stack>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>

      <ConfirmModalMUI
        isOpen={modalEliminar.isOpen}
        onClose={() => setModalEliminar({ isOpen: false, productoId: null, productoNombre: '' })}
        onConfirm={confirmarEliminar}
        title="¿Eliminar producto?"
        message={`¿Estás seguro que deseas eliminar "${modalEliminar.productoNombre}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
      />
    </>
  );
};

export default MisProductos;
