import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Email as EmailIcon,
  Inventory as InventoryIcon,
  Notifications as NotificationsIcon,
  Home as HomeIcon,
} from '@mui/icons-material';
import Header from '../componentes/Header';

const PedidoConfirmado = () => {
  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
  }, []);

  return (
    <>
      <Head>
        <title>Pedido Confirmado - Tienda Sol</title>
      </Head>

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Header />

        <Container maxWidth="sm" sx={{ py: 6 }}>
          <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                bgcolor: 'success.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              <CheckIcon sx={{ fontSize: 50, color: 'white' }} />
            </Box>

            <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
              ¡Pedido Confirmado!
            </Typography>

            <Typography variant="body1" color="text.secondary" gutterBottom>
              Tu pedido ha sido procesado exitosamente
            </Typography>

            <Paper
              variant="outlined"
              sx={{
                p: 2,
                my: 3,
                bgcolor: 'primary.light',
                borderColor: 'primary.main',
              }}
            >
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Número de pedido:
              </Typography>
              <Chip
                label={`#${id}`}
                color="primary"
                size="medium"
                sx={{ fontSize: '1rem', fontWeight: 700, height: 36 }}
              />
            </Paper>

            <Divider sx={{ my: 3 }} />

            <List sx={{ textAlign: 'left' }}>
              <ListItem disableGutters>
                <ListItemIcon>
                  <EmailIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Email de confirmación enviado"
                  secondary="Te enviamos todos los detalles a tu correo"
                />
              </ListItem>

              <ListItem disableGutters>
                <ListItemIcon>
                  <InventoryIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Pedido en preparación"
                  secondary="Tu pedido está siendo preparado y pronto será enviado"
                />
              </ListItem>

              <ListItem disableGutters>
                <ListItemIcon>
                  <NotificationsIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Notificaciones activas"
                  secondary="Recibirás actualizaciones sobre el estado de tu pedido"
                />
              </ListItem>
            </List>

            <Divider sx={{ my: 3 }} />

            <Stack spacing={2}>
              <Link href="/notificaciones" passHref legacyBehavior>
                <Button
                  component="a"
                  variant="contained"
                  size="large"
                  fullWidth
                  startIcon={<NotificationsIcon />}
                >
                  Ver Notificaciones
                </Button>
              </Link>

              <Link href="/" passHref legacyBehavior>
                <Button
                  component="a"
                  variant="outlined"
                  size="large"
                  fullWidth
                  startIcon={<HomeIcon />}
                >
                  Volver al Inicio
                </Button>
              </Link>
            </Stack>
          </Paper>
        </Container>
      </Box>
    </>
  );
};

export default PedidoConfirmado;
