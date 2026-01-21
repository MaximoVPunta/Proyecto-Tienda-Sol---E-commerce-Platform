import { useContext, useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from 'next/link';
import { 
  Box, 
  Container, 
  Typography, 
  Button, 
  IconButton,
  Paper,
  Stack,
  Divider,
  ButtonGroup,
  Chip,
  Alert,
  Grid
} from '@mui/material';
import {
  ShoppingCart as ShoppingCartIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  ArrowBack as ArrowBackIcon,
  Payment as PaymentIcon,
} from '@mui/icons-material';
import Header from "../componentes/Header";
import { CartContext } from "../contextoCarrito/carritoContexto.js";
import { UserContext } from "../contextoCarrito/usuarioContexto.js";
import { ThemeContext } from "../context/ThemeContext.js";

export default function CartPage() {
  const router = useRouter();
  const { cartItems, removeProductFromCart, updateQuantity } = useContext(CartContext);
  const { isAuthenticated } = useContext(UserContext);
  const { mode } = useContext(ThemeContext);
  const [processingCheckout, setProcessingCheckout] = useState(false);
  
  const subtotal = cartItems.reduce((sum, item) => sum + (item.precio * item.quantity), 0);
  const envio = subtotal > 50000 ? 0 : 3500; 
  const total = subtotal + envio;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      router.push('/login?redirect=checkout');
      return;
    }
    
    router.push('/checkout');
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    updateQuantity(productId, newQuantity);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Header />
      
      <Container 
        component="main"
        maxWidth="xl"
        sx={{ py: 4, minHeight: '70vh' }}
        role="main"
        aria-label="Carrito de compras"
      >
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{ mb: 4, color: 'text.primary', fontWeight: 600 }}
          id="cart-heading"
        >
          <ShoppingCartIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
          Mi Carrito de Compras
        </Typography>

        {cartItems.length === 0 ? (
          <Paper
            elevation={0}
            sx={{
              p: 8,
              textAlign: 'center',
              bgcolor: mode === 'dark' ? 'grey.900' : 'grey.50',
              borderRadius: 3,
            }}
            role="status"
            aria-live="polite"
          >
            <ShoppingCartIcon 
              sx={{ 
                fontSize: 80, 
                color: mode === 'dark' ? 'grey.700' : 'grey.300', 
                mb: 2 
              }} 
              aria-hidden="true"
            />
            <Typography variant="h5" component="h2" gutterBottom>
              Tu carrito está vacío
            </Typography>
            <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
              ¡Agrega productos para comenzar a comprar!
            </Typography>
            <Link href="/" passHref legacyBehavior>
              <Button
                component="a"
                variant="contained"
                size="large"
                aria-label="Ir a explorar productos"
              >
                Explorar productos
              </Button>
            </Link>
          </Paper>
        ) : (
          <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
            {/* Lista de productos */}
            <Grid item xs={12} md={8} sx={{ width: '100%' }}>
              <Paper
                component="section"
                sx={{ p: 3, borderRadius: 3, width: '100%' }}
                aria-labelledby="cart-items-heading"
              >
                <Typography
                  variant="h6"
                  component="h2"
                  gutterBottom
                  id="cart-items-heading"
                >
                  Productos ({cartItems.length})
                </Typography>
                
                <Stack spacing={2} sx={{ mt: 3 }}>
                  {cartItems.map((item, index) => {
                    const imagenProducto = item.fotos && item.fotos.length > 0 
                      ? item.fotos[0] 
                      : item.imagen || null;
                    
                    return (
                    <Box key={item._id}>
                      <Stack
                        component="article"
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: 'flex-start' }}
                        aria-labelledby={`item-title-${item._id}`}
                      >
                        {/* Imagen del producto */}
                        <Box
                          sx={{
                            width: 80,
                            minWidth: 80,
                            height: 80,
                            bgcolor: 'grey.200',
                            borderRadius: 2,
                            overflow: 'hidden',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '2rem',
                          }}
                          aria-hidden="true"
                        >
                          {imagenProducto ? (
                            <img
                              src={imagenProducto}
                              alt={item.titulo || item.nombre}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            '📦'
                          )}
                        </Box>
                        
                        {/* Detalles del producto */}
                        <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography
                                variant="subtitle1"
                                component="h3"
                                fontWeight={600}
                                id={`item-title-${item._id}`}
                                sx={{ 
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                }}
                              >
                                {item.titulo || item.nombre}
                              </Typography>
                              
                              <Typography
                                variant="h6"
                                color="primary"
                                aria-label={`Precio unitario: ${item.precio?.toLocaleString('es-AR')} pesos`}
                              >
                                ${item.precio?.toLocaleString('es-AR')}
                              </Typography>
                            </Box>
                            
                            {/* Botón eliminar */}
                            <IconButton
                              color="error"
                              onClick={() => removeProductFromCart(item._id)}
                              aria-label={`Eliminar ${item.titulo || item.nombre} del carrito`}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Stack>
                          
                          {/* Selector de cantidad */}
                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { xs: 'flex-start', sm: 'center' } }}>
                            <ButtonGroup
                              size="small"
                              variant="outlined"
                              role="group"
                              aria-label="Selector de cantidad"
                            >
                              <IconButton
                                onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                aria-label="Disminuir cantidad"
                                aria-controls={`quantity-${item._id}`}
                                size="small"
                                sx={{
                                  color: mode === 'dark' ? '#000000' : 'inherit',
                                  '&:hover': {
                                    color: mode === 'dark' ? '#000000' : 'primary.main',
                                  },
                                }}
                              >
                                <RemoveIcon fontSize="small" />
                              </IconButton>
                              <Box
                                sx={{
                                  px: 3,
                                  display: 'flex',
                                  alignItems: 'center',
                                  border: '1px solid',
                                  borderColor: 'divider',
                                  borderLeft: 'none',
                                  borderRight: 'none',
                                  bgcolor: mode === 'dark' ? '#0A0A0A' : 'transparent',
                                }}
                              >
                                <Typography
                                  id={`quantity-${item._id}`}
                                  role="status"
                                  aria-live="polite"
                                  aria-label={`Cantidad: ${item.quantity}`}
                                  fontWeight={700}
                                  sx={{
                                    color: mode === 'dark' ? '#FFFFFF' : 'text.primary',
                                  }}
                                >
                                  {item.quantity}
                                </Typography>
                              </Box>
                              <IconButton
                                onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                                disabled={item.stock && item.quantity >= item.stock}
                                aria-label="Aumentar cantidad"
                                aria-controls={`quantity-${item._id}`}
                                size="small"
                                sx={{
                                  color: mode === 'dark' ? '#000000' : 'inherit',
                                  '&:hover': {
                                    color: mode === 'dark' ? '#000000' : 'primary.main',
                                  },
                                }}
                              >
                                <AddIcon fontSize="small" />
                              </IconButton>
                            </ButtonGroup>
                            
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              aria-label={`Subtotal: ${(item.precio * item.quantity).toLocaleString('es-AR')} pesos`}
                            >
                              Subtotal: <strong>${(item.precio * item.quantity).toLocaleString('es-AR')}</strong>
                            </Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                      
                      {index < cartItems.length - 1 && <Divider sx={{ my: 2 }} />}
                    </Box>
                  )}
                  )}
                </Stack>
              </Paper>
            </Grid>

            {/* Resumen del pedido */}
            <Grid item xs={12} md={4} sx={{ width: '100%' }}>
              <Paper
                component="aside"
                sx={{ 
                  p: 3, 
                  borderRadius: 3,
                  width: '100%',
                  position: { xs: 'relative', md: 'sticky' }, 
                  top: { md: 100 }
                }}
                aria-labelledby="cart-summary-heading"
                role="complementary"
              >
                <Typography
                  variant="h6"
                  component="h3"
                  gutterBottom
                  id="cart-summary-heading"
                >
                  Resumen del Pedido
                </Typography>
                
                <Stack spacing={2} sx={{ my: 3 }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2">
                      Subtotal ({cartItems.length} {cartItems.length === 1 ? 'producto' : 'productos'}):
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      aria-label={`Subtotal: ${subtotal.toLocaleString('es-AR')} pesos`}
                    >
                      ${subtotal.toLocaleString('es-AR')}
                    </Typography>
                  </Stack>
                  
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2">Envío:</Typography>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color={envio === 0 ? 'success.main' : 'text.primary'}
                      aria-label={envio === 0 ? 'Envío gratis' : `Costo de envío: ${envio.toLocaleString('es-AR')} pesos`}
                    >
                      {envio === 0 ? '¡Gratis! 🎉' : `$${envio.toLocaleString('es-AR')}`}
                    </Typography>
                  </Stack>
                  
                  {subtotal < 50000 && subtotal > 0 && (
                    <Alert
                      severity="info"
                      icon="💡"
                      role="status"
                      aria-live="polite"
                    >
                      Te faltan <strong>${(50000 - subtotal).toLocaleString('es-AR')}</strong> para envío gratis
                    </Alert>
                  )}
                  
                  <Divider />
                  
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="h6" fontWeight={700}>
                      Total:
                    </Typography>
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      color="primary"
                      aria-label={`Total a pagar: ${total.toLocaleString('es-AR')} pesos`}
                    >
                      ${total.toLocaleString('es-AR')}
                    </Typography>
                  </Stack>
                </Stack>
                
                <Stack spacing={2}>
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    onClick={handleCheckout}
                    disabled={processingCheckout}
                    startIcon={<PaymentIcon />}
                    aria-label={processingCheckout ? 'Procesando compra' : 'Finalizar compra'}
                  >
                    {processingCheckout ? 'Procesando...' : 'Finalizar Compra'}
                  </Button>
                  
                  <Link href="/" passHref legacyBehavior>
                    <Button
                      component="a"
                      variant="outlined"
                      fullWidth
                      startIcon={<ArrowBackIcon />}
                      aria-label="Volver a explorar productos"
                    >
                      Seguir comprando
                    </Button>
                  </Link>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
}