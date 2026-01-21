import { useContext, useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  IconButton,
  Box,
  Chip,
  Stack,
  ButtonGroup,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as ShoppingCartIcon,
  CheckCircle as CheckCircleIcon,
  Store as StoreIcon,
  Block as BlockIcon,
} from '@mui/icons-material';
import { CartContext } from '../contextoCarrito/carritoContexto';
import { UserContext } from '../contextoCarrito/usuarioContexto';

function ProductoBase({ product }) {
  
  const { addProductToCart, getQuantityInCart } = useContext(CartContext);
  const { user, isAuthenticated } = useContext(UserContext);
  const [isAdded, setIsAdded] = useState(false);
  const [cantItem, setCantItem] = useState(1);
  
  const productId = product._id || product.id;


  const stockDisponible = product.stock !== undefined ? product.stock : 10;
  const cantidadEnCarrito = getQuantityInCart(productId);
  const yaTieneMaximo = cantidadEnCarrito >= stockDisponible;
  const stockRestanteParaUsuario = Math.max(0, stockDisponible - cantidadEnCarrito);

  
  const esVendedor = isAuthenticated && user?.tipo === 'VENDEDOR';
  
  const agregarAlCarrito = () => {
    if (esVendedor) return; 
    
    // Validación extra de seguridad
    if (cantItem > stockRestanteParaUsuario) return;

    addProductToCart(product, cantItem);
    setIsAdded(true);
    
    setTimeout(() => {
      setIsAdded(false);
      setCantItem(1);
    }, 2000);
  };
  
  const manejoAumentoCant = () => {
    if (esVendedor) return;
    if (cantItem >= stockRestanteParaUsuario) return;
    setCantItem(currentQuantity => currentQuantity + 1);
  };

  const manejoDecrecimientoCant = () => {
    if (esVendedor) return;
    setCantItem(currentQuantity => (currentQuantity > 1 ? currentQuantity - 1 : 1));
  };

  const stockStatus = stockDisponible === 0 ? 'out' : stockDisponible < 5 ? 'low' : 'available';
  
  const imagenProducto = product.fotos && product.fotos.length > 0 
    ? product.fotos[0] 
    : product.imagen || null;

  return (
    <Card
      component="article"
      style={{
        height: '580px',
        minHeight: '580px',
        maxHeight: '580px',
      }}
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
        flexGrow: 0,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
        },
      }}
      aria-labelledby={`product-title-${productId}`}
    >
      {/* Imagen del producto */}
      <Link href={`/producto/${productId}`} passHref legacyBehavior>
        <Box
          component="a"
          style={{
            height: '280px',
            minHeight: '280px',
            maxHeight: '280px',
          }}
          sx={{
            position: 'relative',
            width: '100%',
            flexShrink: 0,
            flexGrow: 0,
            bgcolor: '#F5F5F5',
            overflow: 'hidden',
            textDecoration: 'none',
          }}
          aria-label={`Ver detalles de ${product.titulo || product.nombre}`}
        >
          {imagenProducto ? (
            <CardMedia
              component="img"
              image={imagenProducto}
              alt={product.titulo || product.nombre}
              style={{
                width: '100%',
                height: '280px',
                objectFit: 'cover',
                display: 'block',
              }}
              loading="lazy"
            />
          ) : (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '4rem',
                color: 'grey.400',
              }}
              aria-hidden="true"
            >
              📦
            </Box>
          )}

          {/* Badge de stock */}
          {stockStatus !== 'available' && (
            <Chip
              label={stockStatus === 'out' ? 'Sin stock' : 'Pocas unidades'}
              color={stockStatus === 'out' ? 'error' : 'warning'}
              size="small"
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                fontWeight: 700,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              }}
            />
          )}
        </Box>
      </Link>

      {/* Contenido del producto */}
      <CardContent 
        style={{
          height: '300px',
          minHeight: '300px',
          maxHeight: '300px',
        }}
        sx={{ 
          width: '100%',
          display: 'flex', 
          flexDirection: 'column',
          flexShrink: 0,
          flexGrow: 0,
          p: 2.5,
          overflow: 'hidden',
          '&:last-child': { pb: 2.5 }
        }}
      >
        <Link href={`/producto/${productId}`} passHref legacyBehavior>
          <Typography
            component="a"
            variant="h6"
            id={`product-title-${productId}`}
            sx={{
              mb: 1.5,
              fontSize: '1.0625rem',
              fontWeight: 600,
              color: 'text.primary',
              textDecoration: 'none',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              height: '3.2em',
              lineHeight: 1.6,
              flexShrink: 0,
              flexGrow: 0,
              '&:hover': {
                color: 'primary.main',
              },
            }}
          >
            {product.titulo || product.nombre}
          </Typography>
        </Link>

        <Typography
          variant="h5"
          color="primary"
          sx={{ 
            mb: 2, 
            fontWeight: 700, 
            fontSize: '1.75rem',
            letterSpacing: '-0.02em',
            height: '2.1rem',
            flexShrink: 0,
            flexGrow: 0,
          }}
          aria-label={`Precio: ${product.precio?.toLocaleString('es-AR')} pesos`}
        >
          ${product.precio?.toLocaleString('es-AR')}
        </Typography>

        {/* Categorías */}
        <Box sx={{ 
          mb: 2, 
          height: '32px',
          overflow: 'hidden',
          flexShrink: 0,
          flexGrow: 0,
        }}>
          {product.categorias && product.categorias.length > 0 && (
            <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'nowrap', gap: 0.75 }}>
              {product.categorias.slice(0, 2).map((cat, index) => (
                <Chip
                  key={index}
                  label={cat}
                  size="small"
                  variant="outlined"
                  sx={{ 
                    fontSize: '0.75rem', 
                    height: 26,
                    borderRadius: 8,
                  }}
                />
              ))}
            </Stack>
          )}
        </Box>

        {/* Botones - Área con altura fija */}
        <Box sx={{ 
          height: '120px', 
          flexShrink: 0,
          flexGrow: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
        }}>
          {esVendedor ? (
            /* Vista para vendedores */
            <Link href={`/vendedor/editar-producto/${productId}`} passHref legacyBehavior>
              <Button
                component="a"
                variant="outlined"
                fullWidth
                startIcon={<StoreIcon />}
                aria-label={`Editar producto ${product.titulo || product.nombre}`}
              >
                Editar Producto
              </Button>
            </Link>
          ) : stockStatus === 'out' ? (
            /* Sin stock global */
            <Button
              variant="outlined"
              fullWidth
              disabled
              aria-label="Producto sin stock"
            >
              Sin Stock
            </Button>
          ) : isAdded ? (
            /* Producto RECIÉN agregado (feedback visual temporal) */
            <Button
              variant="contained"
              color="success"
              fullWidth
              startIcon={<CheckCircleIcon />}
              disabled
              aria-label="Producto agregado al carrito"
            >
              Agregado ✓
            </Button>
          ) : yaTieneMaximo ? (
            /* 4. CASO STOCK MÁXIMO ALCANZADO: Botón gris */
            <Button
              variant="contained"
              fullWidth
              disabled
              startIcon={<BlockIcon />}
              sx={{
                '&.Mui-disabled': {
                  bgcolor: 'action.disabledBackground',
                  color: 'text.disabled',
                }
              }}
              aria-label="Stock máximo alcanzado en el carrito"
            >
              Stock Máximo en Carrito
            </Button>
          ) : (
            /* Agregar al carrito (Selector + Botón) */
            <Stack spacing={1.5}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1.5,
                  p: 0.5,
                  backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#F5F5F5',
                  borderRadius: 12,
                }}
              >
                <IconButton
                  onClick={manejoDecrecimientoCant}
                  disabled={cantItem <= 1}
                  aria-label="Disminuir cantidad"
                  size="small"
                  sx={{
                    width: 36,
                    height: 36,
                    backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : '#FFFFFF',
                    border: (theme) => theme.palette.mode === 'dark' ? '1.5px solid rgba(255, 255, 255, 0.12)' : '1.5px solid #E0E0E0',
                    '&:hover': {
                      backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : '#FFF4F0',
                      borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : '#FF6B35',
                    },
                  }}
                >
                  <RemoveIcon fontSize="small" />
                </IconButton>
                
                <Box
                  sx={{
                    minWidth: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    px: 2,
                    py: 0.75,
                    backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : '#FFFFFF',
                    borderRadius: 8,
                    border: (theme) => theme.palette.mode === 'dark' ? '1.5px solid rgba(255, 255, 255, 0.12)' : '1.5px solid #E0E0E0',
                  }}
                >
                  <Typography
                    fontWeight={700}
                    fontSize="1.0625rem"
                    color="text.primary"
                    role="status"
                    aria-live="polite"
                  >
                    {cantItem}
                  </Typography>
                </Box>
                
                <IconButton
                  onClick={manejoAumentoCant}
                  /* Deshabilita el botón + si intentas superar lo disponible */
                  disabled={cantItem >= stockRestanteParaUsuario}
                  aria-label="Aumentar cantidad"
                  size="small"
                  sx={{
                    width: 36,
                    height: 36,
                    backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : '#FFFFFF',
                    border: (theme) => theme.palette.mode === 'dark' ? '1.5px solid rgba(255, 255, 255, 0.12)' : '1.5px solid #E0E0E0',
                    '&:hover': {
                      backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : '#FFF4F0',
                      borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : '#FF6B35',
                    },
                    '&.Mui-disabled': {
                      opacity: 0.5,
                    }
                  }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Box>

              <Button
                variant="contained"
                fullWidth
                onClick={agregarAlCarrito}
                startIcon={<ShoppingCartIcon />}
                size="medium"
                sx={{
                  py: 0.75,
                  fontSize: '0.9rem',
                  fontWeight: 700,
                }}
                aria-label={`Agregar ${cantItem} al carrito`}
              >
                Agregar al Carrito
              </Button>
            </Stack>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

export default ProductoBase;
