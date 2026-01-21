import Head from 'next/head';
import { Box, Container, Typography, Paper } from '@mui/material';
import Header from '../componentes/Header.jsx';
import ProductList from '../componentes/productos.jsx';

export default function HomePage() {
  return (
    <>
      <Head>
        <title>Tienda Sol - Tu tienda online</title>
        <meta name="description" content="Descubre los mejores productos en Tienda Sol. Compra fácil, rápido y seguro." />
      </Head>

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Header />

        <Box component="main" role="main">
          {/* Hero Section */}
          <Paper
            component="section"
            elevation={0}
            square
            sx={{
              background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              color: 'white',
              py: { xs: 2, md: 3 },
              px: 3,
              textAlign: 'center',
              mb: 3,
              borderRadius: 0, // Sin bordes redondeados
            }}
            aria-labelledby="hero-heading"
          >
            <Container maxWidth="lg">
              <Typography
                id="hero-heading"
                variant="h1"
                component="h1"
                gutterBottom
                sx={{
                  fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                Bienvenido a Tienda Sol
                <Box
                  component="svg"
                  viewBox="0 0 24 24"
                  sx={{ width: { xs: 40, md: 56 }, height: { xs: 40, md: 56 } }}
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="5" fill="currentColor"/>
                  <path d="M12 1v3m0 16v3M3.22 3.22l2.12 2.12m13.44 13.44l2.12 2.12M1 12h3m16 0h3M3.22 20.78l2.12-2.12M18.66 5.34l2.12-2.12" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round"/>
                </Box>
              </Typography>
              <Typography
                variant="h5"
                component="p"
                sx={{
                  fontSize: { xs: '0.875rem', sm: '1rem', md: '1.1rem' },
                  maxWidth: 800,
                  mx: 'auto',
                  opacity: 0.95,
                }}
              >
                Encuentra los mejores productos al mejor precio. Compra fácil, rápido y seguro.
              </Typography>
            </Container>
          </Paper>

          {/* Products Section */}
          <Container
            component="section"
            maxWidth="lg"
            sx={{ py: 2 }}
            aria-labelledby="products-heading"
          >
            <Typography
              id="products-heading"
              variant="h2"
              component="h2"
              align="center"
              color="text.primary"
              gutterBottom
              sx={{ 
                mb: 4,
                fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' }
              }}
            >
              <span aria-hidden="true">🌟</span> Productos Destacados
            </Typography>
            <ProductList />
          </Container>
        </Box>

        {/* Footer */}
        <Box
          component="footer"
          role="contentinfo"
          sx={{
            bgcolor: 'secondary.main',
            color: (theme) => theme.palette.mode === 'dark' ? 'white' : 'black',
            py: 4,
            px: { xs: 2, sm: 3 },
            textAlign: 'center',
            mt: 8,
            width: '100%',
            marginLeft: 0,
            marginRight: 0,
          }}
        >
          <Typography variant="body1" gutterBottom>
            &copy; 2025 Tienda Sol. Todos los derechos reservados.
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Diseñado con <span aria-label="amor">❤️</span> para ofrecer la mejor experiencia de compra
          </Typography>
        </Box>
      </Box>
    </>
  );
}