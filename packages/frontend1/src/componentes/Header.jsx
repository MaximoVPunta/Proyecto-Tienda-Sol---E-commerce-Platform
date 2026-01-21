// componentes/Header.jsx - Header con Material UI
import { useContext } from 'react';
import Link from 'next/link';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  IconButton, 
  Badge, 
  Button,
  Box,
  Chip,
  Avatar,
  Tooltip
} from '@mui/material';
import {
  ShoppingCart as ShoppingCartIcon,
  Notifications as NotificationsIcon,
  Inventory as InventoryIcon,
  Person as PersonIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
} from '@mui/icons-material';
import { CartContext } from '../contextoCarrito/carritoContexto';
import { UserContext } from '../contextoCarrito/usuarioContexto';
import { NotificacionesContext } from '../contextoCarrito/notificacionesContexto';
import { ThemeContext } from '../context/ThemeContext';

function Header() {
  const { cartItems } = useContext(CartContext);
  const { user, isAuthenticated, loading } = useContext(UserContext);
  const { mode, toggleTheme } = useContext(ThemeContext);
  const { contarNoLeidas } = useContext(NotificacionesContext);

  const totalItems = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const notificacionesNoLeidas = contarNoLeidas();

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      component="header"
      role="banner"
      sx={{
        backgroundColor: mode === 'light' ? '#FFFFFF' : '#121212',
        borderBottom: mode === 'light' ? '1px solid #E0E0E0' : '1px solid #2A2A2A',
        width: '100%',
        left: 0,
        right: 0,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', gap: 2, py: 1, px: 0 }}>
        {/* Logo */}
        <Link href="/">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              textDecoration: 'none',
              color: 'primary.main',
              transition: 'all 0.2s',
              ml: { xs: 2, sm: 3 },
              '&:hover': {
                transform: 'scale(1.02)',
              },
              cursor: 'pointer'
            }}
            aria-label="Tienda Sol - Ir a página principal"
          >
              <Box
                component="svg"
                viewBox="0 0 24 24"
                sx={{ 
                  width: 32, 
                  height: 32,
                  fill: 'currentColor',
                }}
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" fill="currentColor"/>
                <path d="M12 1v3m0 16v3M3.22 3.22l2.12 2.12m13.44 13.44l2.12 2.12M1 12h3m16 0h3M3.22 20.78l2.12-2.12M18.66 5.34l2.12-2.12" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round"/>
              </Box>
              <Typography
                variant="h6"
                component="span"
                sx={{ 
                  fontWeight: 700, 
                  fontSize: { xs: '1.25rem', md: '1.5rem' },
                  color: mode === 'light' ? '#2C3E50' : '#FFFFFF',
                  letterSpacing: '-0.02em',
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                Tienda Sol
              </Typography>
          </Box>
        </Link>

        {/* Navegación */}
        <Box
          component="nav"
          sx={{ display: 'flex', alignItems: 'center', gap: 0, mr: { xs: 2, sm: 3 } }}
          role="navigation"
          aria-label="Navegación principal"
        >
          {isAuthenticated ? (
            <>
              {/* Toggle Modo Oscuro/Claro */}
              <Tooltip title={mode === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}>
                <IconButton
                  onClick={toggleTheme}
                  sx={{
                    p: { xs: 1, sm: 1 },
                    color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                    '&:hover': {
                      color: 'primary.main',
                      backgroundColor: 'primary.pale',
                    },
                  }}
                  aria-label={mode === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                >
                  {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
                </IconButton>
              </Tooltip>

              {/* Notificaciones */}
              <Link href="/notificaciones">
                <IconButton
                  sx={{
                    p: { xs: 1, sm: 1 },
                    color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                    '&:hover': {
                      color: 'primary.main',
                      backgroundColor: 'primary.pale',
                    },
                  }}
                  aria-label={`Ver notificaciones, ${notificacionesNoLeidas} no leídas`}
                  title="Notificaciones"
                >
                  <Badge 
                    badgeContent={notificacionesNoLeidas} 
                    color="error"
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: '#FF6B35',
                        color: '#FFFFFF',
                        fontWeight: 700,
                      },
                    }}
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Link>

              {/* Productos del vendedor */}
              {user.tipo === 'VENDEDOR' && (
                <Link href="/vendedor/productos">
                  <IconButton
                    sx={{
                      p: { xs: 1, sm: 1 },
                      color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                      '&:hover': {
                        color: 'primary.main',
                        backgroundColor: 'primary.pale',
                      },
                    }}
                    aria-label="Mis productos como vendedor"
                    title="Mis Productos"
                  >
                    <InventoryIcon />
                  </IconButton>
                </Link>
              )}

              {/* Carrito (solo compradores) */}
              {user.tipo !== 'VENDEDOR' && (
                <Link href="/carrito">
                  <IconButton
                    sx={{
                      p: { xs: 1, sm: 1 },
                      color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                      '&:hover': {
                        color: 'primary.main',
                        backgroundColor: 'primary.pale',
                      },
                    }}
                    aria-label={`Carrito de compras, ${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`}
                  >
                    <Badge 
                      badgeContent={totalItems} 
                      color="primary"
                      sx={{
                        '& .MuiBadge-badge': {
                          backgroundColor: '#FF6B35',
                          color: '#FFFFFF',
                          fontWeight: 700,
                        },
                      }}
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      <ShoppingCartIcon />
                    </Badge>
                  </IconButton>
                </Link>
              )}

              {/* Perfil de usuario */}
              <Link href="/perfil">
                <Button
                  startIcon={
                    <Avatar
                      sx={{ 
                        width: 32, 
                        height: 32, 
                        bgcolor: 'primary.main',
                        fontSize: '0.875rem',
                        fontWeight: 700,
                      }}
                    >
                      {user.nombre.charAt(0).toUpperCase()}
                    </Avatar>
                  }
                  endIcon={
                    <Chip
                      label={user.tipo === 'COMPRADOR' ? '🛒' : user.tipo === 'VENDEDOR' ? '🏪' : '⚙️'}
                      size="small"
                      sx={{ 
                        height: 22,
                        bgcolor: mode === 'light' ? 'primary.pale' : '#1A1A1A',
                        color: 'primary.main',
                        fontWeight: 600,
                      }}
                      aria-label={`Tipo de usuario: ${user.tipo}`}
                    />
                  }
                  sx={{
                    textTransform: 'none',
                    display: { xs: 'none', sm: 'flex' },
                    color: mode === 'light' ? 'text.primary' : '#FFFFFF',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: 'primary.pale',
                      color: 'primary.main',
                    },
                  }}
                  aria-label={`Perfil de ${user.nombre}`}
                  title={user.nombre}
                >
                  {user.nombre.split(' ')[0]}
                </Button>
              </Link>

              {/* Versión móvil del perfil */}
              <Link href="/perfil">
                <IconButton
                  sx={{ 
                    p: { xs: 1, sm: 1 },
                    display: { xs: 'inline-flex', sm: 'none' },
                    color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                    '&:hover': {
                      color: 'primary.main',
                      backgroundColor: 'primary.pale',
                    },
                  }}
                  aria-label={`Perfil de ${user.nombre}`}
                >
                  <PersonIcon />
                </IconButton>
              </Link>
            </>
          ) : (
            <>
              {/* Toggle Modo Oscuro/Claro (usuarios no autenticados) */}
              <Tooltip title={mode === 'light' ? 'Activar modo oscuro' : 'Activar modo claro'}>
                <IconButton
                  onClick={toggleTheme}
                  sx={{
                    p: { xs: 1, sm: 1 },
                    color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                    '&:hover': {
                      color: 'primary.main',
                      backgroundColor: 'primary.pale',
                    },
                  }}
                  aria-label={mode === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                >
                  {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
                </IconButton>
              </Tooltip>

              {/* Carrito (usuarios no autenticados) */}
              <Link href="/carrito">
                <IconButton
                  sx={{
                    p: { xs: 1, sm: 1 },
                    color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                    '&:hover': {
                      color: 'primary.main',
                      backgroundColor: 'primary.pale',
                    },
                  }}
                  aria-label={`Carrito de compras, ${totalItems} ${totalItems === 1 ? 'producto' : 'productos'}`}
                >
                  <Badge 
                    badgeContent={totalItems} 
                    color="primary"
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: '#FF6B35',
                        color: '#FFFFFF',
                        fontWeight: 700,
                      },
                    }}
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    <ShoppingCartIcon />
                  </Badge>
                </IconButton>
              </Link>

              {/* Login y Registro - Desktop */}
              <Link href="/login">
                <Button
                  variant="text"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    color: mode === 'light' ? 'text.primary' : '#FFFFFF',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: 'primary.pale',
                      color: 'primary.main',
                    },
                  }}
                  aria-label="Iniciar sesión en tu cuenta"
                >
                  Iniciar Sesión
                </Button>
              </Link>
              <Link href="/registro">
                <Button
                  variant="contained"
                  color="primary"
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    fontWeight: 700,
                    boxShadow: '0 2px 8px rgba(255,107,53,0.25)',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(255,107,53,0.35)',
                    },
                  }}
                  aria-label="Crear una cuenta nueva"
                >
                  Registrarse
                </Button>
              </Link>

              {/* Ícono de usuario - Mobile */}
              <Link href="/login">
                <IconButton
                  sx={{
                    display: { xs: 'inline-flex', sm: 'none' },
                    color: mode === 'light' ? 'text.secondary' : '#FFFFFF',
                    '&:hover': {
                      color: 'primary.main',
                      backgroundColor: 'primary.pale',
                    },
                  }}
                  aria-label="Iniciar sesión o registrarse"
                  title="Iniciar Sesión"
                >
                  <Box
                    component="svg"
                    width="24"
                    height="24"
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    sx={{ width: 24, height: 24 }}
                  >
                    <path
                      d="M40 42V38C40 35.8783 39.1571 33.8434 37.6569 32.3431C36.1566 30.8429 34.1217 30 32 30H16C13.8783 30 11.8434 30.8429 10.3431 32.3431C8.84285 33.8434 8 35.8783 8 38V42M32 14C32 18.4183 28.4183 22 24 22C19.5817 22 16 18.4183 16 14C16 9.58172 19.5817 6 24 6C28.4183 6 32 9.58172 32 14Z"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Box>
                </IconButton>
              </Link>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;