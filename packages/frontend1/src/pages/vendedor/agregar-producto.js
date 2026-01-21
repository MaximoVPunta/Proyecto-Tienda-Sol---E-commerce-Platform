import { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  Alert,
  Divider,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Inventory as InventoryIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import Header from '../../componentes/Header';
import { UserContext } from '../../contextoCarrito/usuarioContexto';
import { createProduct } from '../../services/api';
import toastService from '../../services/toastService';
import { useLoading } from '../../context/LoadingContext';
import SelectorCategorias from '../../componentes/SelectorCategorias';

const AgregarProducto = () => {
  const router = useRouter();
  const { user, isAuthenticated } = useContext(UserContext);
  const { showLoading, hideLoading } = useLoading();
  
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    moneda: 'ARS',
    stock: '',
    categorias: [],
    fotos: [''],
    metodosPagoAceptados: []
  });

  const [error, setError] = useState('');
  const [errores, setErrores] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    stock: ''
  });

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'VENDEDOR') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  const metodosPago = ['Débito', 'Crédito', 'Transferencia', 'Efectivo'];

  // Validaciones
  const validarTitulo = (valor) => {
    if (!valor.trim()) return 'El título es requerido';
    if (valor.length < 3) return 'El título debe tener al menos 3 caracteres';
    if (valor.length > 100) return 'El título no puede exceder 100 caracteres';
    if (!/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s\-.,]+$/.test(valor)) {
      return 'El título solo puede contener letras, números, espacios y signos básicos';
    }
    return '';
  };

  const validarDescripcion = (valor) => {
    if (!valor.trim()) return 'La descripción es requerida';
    if (valor.length < 10) return 'La descripción debe tener al menos 10 caracteres';
    if (valor.length > 1000) return 'La descripción no puede exceder 1000 caracteres';
    return '';
  };

  const validarPrecio = (valor) => {
    if (!valor) return 'El precio es requerido';
    const numero = parseFloat(valor);
    if (isNaN(numero)) return 'El precio debe ser un número válido';
    if (numero <= 0) return 'El precio debe ser mayor a 0';
    if (numero > 99999999) return 'El precio es demasiado alto';
    return '';
  };

  const validarStock = (valor) => {
    if (!valor) return 'El stock es requerido';
    const numero = parseInt(valor);
    if (isNaN(numero)) return 'El stock debe ser un número entero';
    if (numero < 0) return 'El stock no puede ser negativo';
    if (!Number.isInteger(parseFloat(valor))) return 'El stock debe ser un número entero';
    if (numero > 999999) return 'El stock es demasiado alto';
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData({
      ...formData,
      [name]: value
    });

  
    let error = '';
    switch (name) {
      case 'titulo':
        error = validarTitulo(value);
        break;
      case 'descripcion':
        error = validarDescripcion(value);
        break;
      case 'precio':
        error = validarPrecio(value);
        break;
      case 'stock':
        error = validarStock(value);
        break;
    }

    setErrores({
      ...errores,
      [name]: error
    });
  };

  const handleCategoriasChange = (nuevasCategorias) => {
    setFormData({
      ...formData,
      categorias: nuevasCategorias
    });
  };

  const handleMetodoPagoToggle = (metodo) => {
    if (formData.metodosPagoAceptados.includes(metodo)) {
      setFormData({
        ...formData,
        metodosPagoAceptados: formData.metodosPagoAceptados.filter(m => m !== metodo)
      });
    } else {
      setFormData({
        ...formData,
        metodosPagoAceptados: [...formData.metodosPagoAceptados, metodo]
      });
    }
  };

  const handleFotoChange = (index, value) => {
    const nuevasFotos = [...formData.fotos];
    nuevasFotos[index] = value;
    setFormData({
      ...formData,
      fotos: nuevasFotos
    });
  };

  const agregarCampoFoto = () => {
    setFormData({
      ...formData,
      fotos: [...formData.fotos, '']
    });
  };

  const eliminarCampoFoto = (index) => {
    const nuevasFotos = formData.fotos.filter((_, i) => i !== index);
    if (nuevasFotos.length === 0) {
      nuevasFotos.push('');
    }
    setFormData({
      ...formData,
      fotos: nuevasFotos
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const errorTitulo = validarTitulo(formData.titulo);
    const errorDescripcion = validarDescripcion(formData.descripcion);
    const errorPrecio = validarPrecio(formData.precio);
    const errorStock = validarStock(formData.stock);

    setErrores({
      titulo: errorTitulo,
      descripcion: errorDescripcion,
      precio: errorPrecio,
      stock: errorStock
    });

    if (errorTitulo || errorDescripcion || errorPrecio || errorStock) {
      toastService.error('Por favor corrige los errores en el formulario');
      return;
    }

    if (formData.categorias.length === 0) {
      toastService.error('Debes seleccionar al menos una categoría');
      setError('Debes seleccionar al menos una categoría');
      return;
    }

    if (!user || !user._id) {
      toastService.error('Error: No se pudo identificar al vendedor. Por favor, vuelve a iniciar sesión.');
      setError('Error: No se pudo identificar al vendedor. Por favor, vuelve a iniciar sesión.');
      return;
    }

    showLoading('Creando producto...');

    const productoData = {
      titulo: formData.titulo.trim(),
      descripcion: formData.descripcion.trim(),
      precio: parseFloat(formData.precio),
      moneda: formData.moneda,
      stock: parseInt(formData.stock),
      categorias: formData.categorias,
      fotos: formData.fotos.filter(url => url.trim() !== ''),
      vendedor: user._id,
      activo: true
    };

    createProduct(productoData)
      .then(() => {
        hideLoading();
        toastService.success('¡Producto agregado exitosamente!');
        router.push('/vendedor/productos');
      })
      .catch(err => {
        console.error('Error al crear producto:', err);
        hideLoading();
        toastService.error(err.response?.data?.message || 'No se pudo crear el producto. Intenta nuevamente.');
        setError(err.response?.data?.message || 'No se pudo crear el producto. Intenta nuevamente.');
      });
  };

  if (!user || user.tipo !== 'VENDEDOR') return null;

  return (
    <>
      <Head>
        <title>Agregar Producto - Tienda Sol</title>
      </Head>

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Header />

        <Container maxWidth="md" sx={{ py: 4 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => router.back()}
            sx={{ mb: 2 }}
          >
            Volver
          </Button>

          <Paper sx={{ p: { xs: 2, sm: 3, md: 4 }, borderRadius: 3 }}>
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 1 }}>
              <InventoryIcon color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h4" component="h1" fontWeight={700}>
                Nuevo Producto
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Completa la información para publicar tu producto
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <Stack component="form" onSubmit={handleSubmit} spacing={4}>
              {/* Información Básica */}
              <Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  📝 Información Básica
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Título del Producto"
                    name="titulo"
                    value={formData.titulo}
                    onChange={handleChange}
                    placeholder="Ej: Zapatillas Deportivas Running"
                    required
                    error={!!errores.titulo}
                    helperText={errores.titulo || `${formData.titulo.length}/100 caracteres`}
                  />

                  <TextField
                    fullWidth
                    label="Descripción Detallada"
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleChange}
                    placeholder="Describe las características, materiales, tallas disponibles, etc."
                    multiline
                    rows={4}
                    required
                    error={!!errores.descripcion}
                    helperText={errores.descripcion || `${formData.descripcion.length}/1000 caracteres`}
                  />
                </Stack>
              </Box>

              {/* Precio y Disponibilidad */}
              <Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  💰 Precio y Disponibilidad
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Stack spacing={2}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      fullWidth
                      label="Precio"
                      name="precio"
                      type="number"
                      value={formData.precio}
                      onChange={handleChange}
                      placeholder="0.00"
                      InputProps={{
                        startAdornment: <InputAdornment position="start">$</InputAdornment>,
                      }}
                      inputProps={{ min: 0, step: 0.01 }}
                      required
                      error={!!errores.precio}
                      helperText={errores.precio}
                    />

                    <FormControl fullWidth required>
                      <InputLabel>Moneda</InputLabel>
                      <Select
                        name="moneda"
                        value={formData.moneda}
                        label="Moneda"
                        onChange={handleChange}
                      >
                        <MenuItem value="ARS">🇦🇷 ARS - Peso Argentino</MenuItem>
                        <MenuItem value="USD">🇺🇸 USD - Dólar Estadounidense</MenuItem>
                        <MenuItem value="REAL">🇧🇷 REAL - Real Brasileño</MenuItem>
                      </Select>
                    </FormControl>

                    <TextField
                      fullWidth
                      label="Stock Disponible"
                      name="stock"
                      type="number"
                      value={formData.stock}
                      onChange={handleChange}
                      placeholder="Cantidad"
                      inputProps={{ min: 0, step: 1 }}
                      required
                      error={!!errores.stock}
                      helperText={errores.stock}
                    />
                  </Stack>
                </Stack>
              </Box>

              {/* Categorías */}
              <Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  🏷️ Categorías
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Selecciona o crea categorías para tu producto
                </Typography>

                <SelectorCategorias
                  value={formData.categorias}
                  onChange={handleCategoriasChange}
                  error={error && formData.categorias.length === 0}
                  helperText={formData.categorias.length === 0 ? 'Debes seleccionar al menos una categoría' : ''}
                />
              </Box>

              {/* Fotos del Producto */}
              <Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  📷 Fotos del Producto
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Agrega URLs o rutas de imágenes de tu producto (http://, https://, file://, data:image/..., etc.)
                </Typography>

                <Stack spacing={2}>
                  {formData.fotos.map((foto, index) => (
                    <Stack key={index} direction="row" spacing={2} alignItems="flex-start">
                      <TextField
                        fullWidth
                        label={`URL o Ruta de Imagen ${index + 1}`}
                        value={foto}
                        onChange={(e) => handleFotoChange(index, e.target.value)}
                        placeholder="https://ejemplo.com/imagen.jpg o file:///ruta/imagen.png"
                      />
                      
                      {formData.fotos.length > 1 && (
                        <Button
                          color="error"
                          onClick={() => eliminarCampoFoto(index)}
                          sx={{ minWidth: 'auto', mt: 1 }}
                        >
                          <DeleteIcon />
                        </Button>
                      )}
                    </Stack>
                  ))}
                  
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={agregarCampoFoto}
                    disabled={formData.fotos.length >= 5}
                    sx={{ alignSelf: 'flex-start' }}
                  >
                    Agregar otra imagen {formData.fotos.length >= 5 && '(Máximo 5)'}
                  </Button>
                </Stack>
              </Box>

              {/* Métodos de Pago */}
              <Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  💳 Métodos de Pago
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  ¿Qué métodos de pago aceptas?
                </Typography>

                <FormGroup>
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {metodosPago.map(metodo => (
                      <FormControlLabel
                        key={metodo}
                        control={
                          <Checkbox
                            checked={formData.metodosPagoAceptados.includes(metodo)}
                            onChange={() => handleMetodoPagoToggle(metodo)}
                          />
                        }
                        label={`${
                          metodo === 'Débito' ? '🏦' :
                          metodo === 'Crédito' ? '💳' :
                          metodo === 'Transferencia' ? '💸' : '💵'
                        } ${metodo}`}
                      />
                    ))}
                  </Stack>
                </FormGroup>
              </Box>

              {/* Botones */}
              <Divider />

              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => router.back()}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  startIcon={<SaveIcon />}
                >
                  Publicar Producto
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </Container>
      </Box>
    </>
  );
};

export default AgregarProducto;
