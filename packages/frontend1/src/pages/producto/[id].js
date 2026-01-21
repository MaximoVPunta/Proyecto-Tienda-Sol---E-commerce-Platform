import React, { useState, useContext, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import {
  Box,
  Container,
  Grid,
  Typography,
  Button,
  IconButton,
  Chip,
  Alert,
  Paper,
  Divider,
  CircularProgress,
  ButtonGroup,
  useTheme
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as ShoppingCartIcon,
  CheckCircle as CheckCircleIcon,
  Store as StoreIcon
} from '@mui/icons-material';
import Header from '../../componentes/Header';
import { CartContext } from '../../contextoCarrito/carritoContexto';
import { UserContext } from '../../contextoCarrito/usuarioContexto';
import { getProductById } from '../../services/api';

const ProductoDetalle = () => {
  const router = useRouter();
  const { id } = router.query;
  const theme = useTheme();
  const { addProductToCart } = useContext(CartContext);
  const { user, isAuthenticated } = useContext(UserContext);

  // Estados
  const [producto, setProducto] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imagenActual, setImagenActual] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  const esVendedor = isAuthenticated && (user?.rolActivo === 'VENDEDOR' || user?.tipo === 'VENDEDOR');

  useEffect(() => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    getProductById(id)
      .then(producto => {
        setProducto(producto);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Error al cargar producto:", err);
        setError("No se pudo cargar el producto. Verifica que exista.");
        setIsLoading(false);
      });
  }, [id]);

  const handleAgregarAlCarrito = () => {
    if (esVendedor || !producto) return;
    if (producto.stock > 0) {
      addProductToCart(producto, cantidad);
      setAgregado(true);
      setTimeout(() => setAgregado(false), 2000);
    }
  };

  const incrementarCantidad = () => {
    if (esVendedor || !producto) return;
    if (cantidad < producto.stock) {
      setCantidad(cantidad + 1);
    }
  };

  const decrementarCantidad = () => {
    if (esVendedor || !producto) return;
    if (cantidad > 1) {
      setCantidad(cantidad - 1);
    }
  };

  const getStockStatus = () => {
    if (!producto) return { text: '', class: '' };
    if (producto.stock === 0) return { text: 'Sin stock', class: 'stock-out' };
    if (producto.stock < 5) return { text: `¡Últimas ${producto.stock} unidades!`, class: 'stock-low' };
    return { text: 'Disponible', class: 'stock-available' };
  };

  const stockStatus = getStockStatus();

  if (isLoading) {
    return (
      <>
        <Head>
          <title>Cargando... - Tienda Sol</title>
        </Head>
        <Header />
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
              <CircularProgress size={60} sx={{ mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Cargando producto...
              </Typography>
            </Paper>
          </Container>
        </Box>
      </>
    );
  }

  if (error || !producto) {
    return (
      <>
        <Head>
          <title>Producto no encontrado - Tienda Sol</title>
        </Head>
        <Header />
        <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
          <Container maxWidth="lg" sx={{ py: 4 }}>
            <Button
              startIcon={<ArrowBackIcon />}
              onClick={() => router.back()}
              sx={{ mb: 3 }}
            >
              Volver
            </Button>
            <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
              <Typography variant="h3" sx={{ mb: 2 }}>❌</Typography>
              <Typography variant="h5" gutterBottom>
                Producto no encontrado
              </Typography>
              <Typography color="text.secondary">
                {error || 'El producto que buscas no existe.'}
              </Typography>
            </Paper>
          </Container>
        </Box>
      </>
    );
  }

  // Preparar imágenes (usar fotos del backend o placeholder)
  const imagenes = producto.fotos && producto.fotos.length > 0
    ? producto.fotos
    : ['https://via.placeholder.com/600x600/FF6B35/FFFFFF?text=Sin+Imagen'];

  // Preparar categorías para mostrar
  const categoriasTexto = producto.categorias && producto.categorias.length > 0
    ? producto.categorias.join(', ')
    : 'Sin categoría';

  return (
    <>
      <Head>
        <title>{producto.titulo} - Tienda Sol</title>
        <meta name="description" content={producto.descripcion} />
      </Head>

      <Header />

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 4 }}>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          {/* Botón Volver */}
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => router.back()}
            sx={{ mb: 3 }}
          >
            Volver
          </Button>

          <Paper sx={{ p: { xs: 2, md: 4 }, borderRadius: 3 }}>
            <Grid container spacing={4}>
              {/* Galería de Imágenes */}
              <Grid item xs={12} md={6}>
                <Box>
                  {/* Imagen Principal */}
                  <Paper
                    elevation={0}
                    sx={{
                      width: '100%',
                      aspectRatio: '1',
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: 1,
                      borderColor: 'divider',
                      mb: 2
                    }}
                  >
                    <Box
                      component="img"
                      src={imagenes[imagenActual]}
                      alt={`${producto.titulo} - Imagen ${imagenActual + 1} de ${imagenes.length}`}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/600x600/FF6B35/FFFFFF?text=Imagen+No+Disponible';
                      }}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  </Paper>

                  {/* Miniaturas */}
                  {imagenes.length > 1 && (
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                      {imagenes.map((img, index) => (
                        <Paper
                          key={index}
                          elevation={imagenActual === index ? 4 : 1}
                          onClick={() => setImagenActual(index)}
                          sx={{
                            width: 80,
                            height: 80,
                            borderRadius: 1,
                            overflow: 'hidden',
                            cursor: 'pointer',
                            border: 2,
                            borderColor: imagenActual === index ? 'primary.main' : 'transparent',
                            transition: 'all 0.2s',
                            '&:hover': {
                              transform: 'scale(1.05)',
                              borderColor: 'primary.main'
                            }
                          }}
                        >
                          <Box
                            component="img"
                            src={img}
                            alt={`Miniatura ${index + 1}`}
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/80x80/FF6B35/FFFFFF?text=?';
                            }}
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                          />
                        </Paper>
                      ))}
                    </Box>
                  )}
                </Box>
              </Grid>

              {/* Información del Producto */}
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
                  {/* Categoría */}
                  <Chip
                    label={categoriasTexto}
                    color="primary"
                    size="small"
                    sx={{ alignSelf: 'flex-start' }}
                  />

                  {/* Título */}
                  <Typography variant="h4" component="h1" fontWeight={600}>
                    {producto.titulo}
                  </Typography>

                  {/* Precio */}
                  <Typography variant="h3" color="primary" fontWeight={700}>
                    ${producto.precio.toLocaleString('es-AR')} {producto.moneda || 'ARS'}
                  </Typography>

                  {/* Estado de Stock */}
                  <Alert
                    severity={
                      producto.stock === 0 ? 'error' :
                      producto.stock < 5 ? 'warning' :
                      'success'
                    }
                    sx={{ borderRadius: 2 }}
                  >
                    {producto.stock === 0 ? 'Sin stock' :
                     producto.stock < 5 ? `¡Últimas ${producto.stock} unidades!` :
                     'Disponible'}
                  </Alert>

                  {/* Descripción */}
                  <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {producto.descripcion || 'Sin descripción disponible'}
                  </Typography>

                  <Divider />

                  {/* Alerta para Vendedores */}
                  {esVendedor && (
                    <Alert severity="info" icon={<StoreIcon />} sx={{ borderRadius: 2 }}>
                      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                        Modo Vendedor
                      </Typography>
                      <Typography variant="body2">
                        Estás visualizando este producto en modo vendedor. No puedes realizar compras.
                      </Typography>
                    </Alert>
                  )}

                  {/* Controles de Compra */}
                  {!esVendedor && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 'auto' }}>
                      {/* Selector de Cantidad */}
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                          Cantidad:
                        </Typography>
                        <ButtonGroup variant="outlined" sx={{ width: 'fit-content' }}>
                          <IconButton
                            onClick={decrementarCantidad}
                            disabled={cantidad <= 1}
                            size="large"
                          >
                            <RemoveIcon />
                          </IconButton>
                          <Button disabled sx={{ minWidth: 60, fontSize: '1.1rem', fontWeight: 600 }}>
                            {cantidad}
                          </Button>
                          <IconButton
                            onClick={incrementarCantidad}
                            disabled={cantidad >= producto.stock}
                            size="large"
                          >
                            <AddIcon />
                          </IconButton>
                        </ButtonGroup>
                      </Box>

                      {/* Botón Agregar al Carrito */}
                      <Button
                        variant="contained"
                        size="large"
                        fullWidth
                        startIcon={agregado ? <CheckCircleIcon /> : <ShoppingCartIcon />}
                        onClick={handleAgregarAlCarrito}
                        disabled={producto.stock === 0}
                        color={agregado ? 'success' : 'primary'}
                        sx={{
                          py: 1.5,
                          fontSize: '1.1rem',
                          fontWeight: 600,
                          borderRadius: 2,
                          textTransform: 'none'
                        }}
                      >
                        {agregado ? 'Agregado al carrito' :
                         producto.stock === 0 ? 'Sin stock' :
                         'Agregar al carrito'}
                      </Button>
                    </Box>
                  )}

                  {/* Información Adicional */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      bgcolor: 'action.hover',
                      borderRadius: 2,
                      mt: 2
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                      Información del producto
                    </Typography>
                    <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                      <Typography component="li" variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                        Stock disponible: {producto.stock} unidades
                      </Typography>
                      <Typography component="li" variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                        Categorías: {categoriasTexto}
                      </Typography>
                      {producto.vendedor && (
                        <Typography component="li" variant="body2" color="text.secondary">
                          Vendedor: {producto.vendedor.nombre || 'No especificado'}
                        </Typography>
                      )}
                    </Box>
                  </Paper>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Container>
      </Box>
    </>
  );
};

export default ProductoDetalle;
