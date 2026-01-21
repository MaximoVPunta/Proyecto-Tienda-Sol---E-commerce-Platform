import { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
  Box,
  Container,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Typography,
  TextField,
  Button,
  Grid,
  Stack,
  Divider,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Checkbox,
  MenuItem,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Chip,
  Alert,
  InputAdornment,
} from '@mui/material';
import {
  LocalShipping as ShippingIcon,
  Payment as PaymentIcon,
  CheckCircle as CheckCircleIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  CreditCard as CreditCardIcon,
} from '@mui/icons-material';
import Header from '../componentes/Header';
import { CartContext } from '../contextoCarrito/carritoContexto';
import { UserContext } from '../contextoCarrito/usuarioContexto';
import toastService from '../services/toastService';
import { createPedido, getMetodosPago, createMetodoPago } from '../services/api';
import {
  detectarMarcaTarjeta,
  validarLuhn,
  validarLongitudTarjeta,
  formatearNumeroTarjeta,
  validarFechaVencimiento,
  formatearFechaVencimiento,
  validarCVV,
  validarTitular,
} from '../utils/cardValidation';

const steps = ['Dirección de Entrega', 'Método de Pago', 'Confirmación'];

const Checkout = () => {
  const router = useRouter();
  const { cartItems, clearCart } = useContext(CartContext);
  const { user, isAuthenticated, recargarPerfil } = useContext(UserContext);

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [direccion, setDireccion] = useState({
    calle: '',
    altura: '',
    piso: '',
    departamento: '',
    codigoPostal: '',
    ciudad: '',
    provincia: '',
    pais: 'Argentina',
  });

  const [erroresDireccion, setErroresDireccion] = useState({
    calle: '',
    altura: '',
    ciudad: '',
    provincia: '',
    codigoPostal: ''
  });

  const [metodoPago, setMetodoPago] = useState({
    tipo: 'CREDITO',
    numeroTarjeta: '',
    titular: '',
    vencimiento: '',
    cvv: '',
    cuotas: 1,
    guardar: false
  });

  const [metodoPagoSeleccionado, setMetodoPagoSeleccionado] = useState(null);
  const [metodosPagoGuardados, setMetodosPagoGuardados] = useState([]);
  const [loadingMetodosPago, setLoadingMetodosPago] = useState(false);
  const [usarTarjetaGuardada, setUsarTarjetaGuardada] = useState(false);
  
  const [erroresPago, setErroresPago] = useState({
    numeroTarjeta: '',
    titular: '',
    vencimiento: '',
    cvv: ''
  });

  const [marcaTarjeta, setMarcaTarjeta] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
    if (cartItems.length === 0 && activeStep === 0) {
      router.push('/carrito');
    }
  }, [isAuthenticated, cartItems, activeStep, router]);

  // Cargar métodos de pago guardados cuando se llega al paso de pago
  useEffect(() => {
    if (activeStep === 1 && isAuthenticated) {
      cargarMetodosPago();
    }
  }, [activeStep, isAuthenticated]);

  const cargarMetodosPago = async () => {
    setLoadingMetodosPago(true);
    try {
      const response = await getMetodosPago();
      const metodos = response.data || response;
      setMetodosPagoGuardados(Array.isArray(metodos) ? metodos : []);
    } catch (error) {
      console.error('Error al cargar métodos de pago:', error);
      setMetodosPagoGuardados([]);
    } finally {
      setLoadingMetodosPago(false);
    }
  };

  const calcularSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.precio * item.quantity), 0);
  };

  const calcularEnvio = () => {
    const subtotal = calcularSubtotal();
    return subtotal > 50000 ? 0 : 3500;
  };

  const calcularTotal = () => {
    return calcularSubtotal() + calcularEnvio();
  };


  const validarCalle = (valor) => {
    if (!valor.trim()) return 'La calle es requerida';
    if (valor.length < 3) return 'La calle debe tener al menos 3 caracteres';
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ0-9\s\-.,]+$/.test(valor)) {
      return 'La calle solo puede contener letras, números y espacios';
    }
    return '';
  };

  const validarAltura = (valor) => {
    if (!valor.trim()) return 'La altura es requerida';
    if (!/^\d+[a-zA-Z]?$/.test(valor)) {
      return 'La altura debe ser un número (ej: 1234 o 1234B)';
    }
    return '';
  };

  const validarCiudad = (valor) => {
    if (!valor.trim()) return 'La ciudad es requerida';
    if (valor.length < 2) return 'La ciudad debe tener al menos 2 caracteres';
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-.,]+$/.test(valor)) {
      return 'La ciudad solo puede contener letras y espacios';
    }
    return '';
  };

  const validarProvincia = (valor) => {
    if (!valor.trim()) return 'La provincia es requerida';
    if (valor.length < 2) return 'La provincia debe tener al menos 2 caracteres';
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\-.,]+$/.test(valor)) {
      return 'La provincia solo puede contener letras y espacios';
    }
    return '';
  };

  const validarCodigoPostal = (valor) => {
    if (!valor.trim()) return 'El código postal es requerido';
    // Argentina: formato NNNN o XNNNNXXX (ej: 1234 o C1234ABC)
    if (!/^[A-Z]?\d{4}[A-Z]{0,3}$/i.test(valor)) {
      return 'Formato inválido (ej: 1234 o C1234ABC)';
    }
    return '';
  };

  const handleDireccionChange = (e) => {
    const { name, value } = e.target;
    
    setDireccion({
      ...direccion,
      [name]: value
    });

    let error = '';
    switch (name) {
      case 'calle':
        error = validarCalle(value);
        break;
      case 'altura':
        error = validarAltura(value);
        break;
      case 'ciudad':
        error = validarCiudad(value);
        break;
      case 'provincia':
        error = validarProvincia(value);
        break;
      case 'codigoPostal':
        error = validarCodigoPostal(value);
        break;
    }

    setErroresDireccion({
      ...erroresDireccion,
      [name]: error
    });
  };

  const handlePagoChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue = type === 'checkbox' ? checked : value;
 
    if (name === 'numeroTarjeta') {
      newValue = formatearNumeroTarjeta(value);
      const marca = detectarMarcaTarjeta(newValue);
      setMarcaTarjeta(marca);
    
      const numeroLimpio = newValue.replace(/\s/g, '');
      let error = '';
      if (numeroLimpio && !validarLuhn(numeroLimpio)) {
        error = 'Número de tarjeta inválido';
      } else if (numeroLimpio && !validarLongitudTarjeta(numeroLimpio, marca)) {
        error = `Debe tener ${marca.longitudValida.join(' o ')} dígitos`;
      }
      setErroresPago({ ...erroresPago, numeroTarjeta: error });
    }

    if (name === 'vencimiento') {
      newValue = formatearFechaVencimiento(value);
      const resultado = validarFechaVencimiento(newValue);
      setErroresPago({ ...erroresPago, vencimiento: resultado.mensaje });
    }

    if (name === 'titular') {
      const resultado = validarTitular(value);
      setErroresPago({ ...erroresPago, titular: resultado.mensaje });
    }
    
    if (name === 'cvv') {
      const marca = marcaTarjeta || detectarMarcaTarjeta(metodoPago.numeroTarjeta);
      const resultado = validarCVV(value, marca);
      setErroresPago({ ...erroresPago, cvv: resultado.mensaje });
    }
    
    setMetodoPago({
      ...metodoPago,
      [name]: newValue
    });
  };

  const validarDireccion = () => {
    const errorCalle = validarCalle(direccion.calle);
    const errorAltura = validarAltura(direccion.altura);
    const errorCiudad = validarCiudad(direccion.ciudad);
    const errorProvincia = validarProvincia(direccion.provincia);
    const errorCodigoPostal = validarCodigoPostal(direccion.codigoPostal);

    setErroresDireccion({
      calle: errorCalle,
      altura: errorAltura,
      ciudad: errorCiudad,
      provincia: errorProvincia,
      codigoPostal: errorCodigoPostal
    });

    return !errorCalle && !errorAltura && !errorCiudad && !errorProvincia && !errorCodigoPostal;
  };

  const validarPago = () => {
    // Si hay una tarjeta guardada seleccionada, es válido
    if (usarTarjetaGuardada && metodoPagoSeleccionado) {
      return true;
    }
    
    const numeroLimpio = metodoPago.numeroTarjeta.replace(/\s/g, '');
    const marca = detectarMarcaTarjeta(numeroLimpio);
    
    const errorNumero = !numeroLimpio 
      ? 'El número de tarjeta es requerido'
      : !validarLuhn(numeroLimpio)
      ? 'Número de tarjeta inválido'
      : !validarLongitudTarjeta(numeroLimpio, marca)
      ? `Debe tener ${marca.longitudValida.join(' o ')} dígitos`
      : '';
    
    const resultadoTitular = validarTitular(metodoPago.titular);
    const resultadoVencimiento = validarFechaVencimiento(metodoPago.vencimiento);
    const resultadoCVV = validarCVV(metodoPago.cvv, marca);
    
    setErroresPago({
      numeroTarjeta: errorNumero,
      titular: resultadoTitular.mensaje,
      vencimiento: resultadoVencimiento.mensaje,
      cvv: resultadoCVV.mensaje
    });
    
    return !errorNumero && resultadoTitular.valido && 
           resultadoVencimiento.valido && resultadoCVV.valido;
  };

  const handleSeleccionarTarjetaGuardada = (metodo) => {
    console.log('🎯 Tarjeta seleccionada:', metodo._id || metodo.id);
    setMetodoPagoSeleccionado(metodo);
    setUsarTarjetaGuardada(true);
    // Limpiar errores del formulario
    setErroresPago({
      numeroTarjeta: '',
      titular: '',
      vencimiento: '',
      cvv: ''
    });
  };

  const handleUsarNuevaTarjeta = () => {
    setMetodoPagoSeleccionado(null);
    setUsarTarjetaGuardada(false);
  };

  const handleNext = () => {
    if (activeStep === 0 && !validarDireccion()) {
      toastService.error('Por favor completa todos los campos de dirección');
      return;
    }
    if (activeStep === 1 && !validarPago()) {
      toastService.error('Por favor completa todos los campos de pago');
      return;
    }
    setActiveStep((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleFinalizarCompra = async () => {
    setLoading(true);

    try {
      if (!user || !user._id) {
        toastService.error('Error: No se pudo identificar al comprador. Por favor, vuelve a iniciar sesión.');
        setLoading(false);
        return;
      }

      // Preparar el método de pago para el pedido
      let metodoPagoParaPedido;

      if (usarTarjetaGuardada && metodoPagoSeleccionado) {
        // Usar tarjeta guardada - incluir el ID del método de pago
        metodoPagoParaPedido = {
          metodoPagoId: metodoPagoSeleccionado._id,
          tipo: metodoPagoSeleccionado.tipo,
          ultimos4Digitos: metodoPagoSeleccionado.ultimos4Digitos,
          marca: metodoPagoSeleccionado.marca
        };
      } else {
        // Nueva tarjeta - guardar si el usuario lo solicita
        if (metodoPago.guardar) {
          try {
            const numeroLimpio = metodoPago.numeroTarjeta.replace(/\s/g, '');
            const marcaDetectada = detectarMarcaTarjeta(numeroLimpio);
            const nombreMarca = marcaDetectada && marcaDetectada.tipo !== 'unknown' 
              ? marcaDetectada.nombre 
              : 'VISA';
            
            // Asegurar que el vencimiento tenga el formato correcto MM/YY
            const vencimientoFormateado = metodoPago.vencimiento.includes('/') 
              ? metodoPago.vencimiento 
              : metodoPago.vencimiento.slice(0, 2) + '/' + metodoPago.vencimiento.slice(2);

            const datosMetodoPago = {
              tipo: metodoPago.tipo,
              marca: nombreMarca,
              numeroTarjeta: numeroLimpio,
              titular: metodoPago.titular.trim(),
              vencimiento: vencimientoFormateado,
              cvv: metodoPago.cvv.trim(),
              predeterminado: metodosPagoGuardados.length === 0
            };

            console.log('📝 Intentando guardar método de pago:', {
              ...datosMetodoPago,
              numeroTarjeta: '****' + numeroLimpio.slice(-4),
              cvv: '***'
            });

            const nuevoMetodo = await createMetodoPago(datosMetodoPago);
            
            console.log('✅ Método de pago guardado:', nuevoMetodo);
            
            // Recargar perfil para actualizar la lista de tarjetas
            try {
              await recargarPerfil();
              console.log('✅ Perfil actualizado con nueva tarjeta');
            } catch (recargarError) {
              console.warn('⚠️ No se pudo recargar el perfil:', recargarError);
            }
            
            // Usar el método recién guardado
            const metodoGuardado = nuevoMetodo.data || nuevoMetodo;
            metodoPagoParaPedido = {
              metodoPagoId: metodoGuardado._id,
              tipo: metodoPago.tipo,
              ultimos4Digitos: metodoPago.numeroTarjeta.slice(-4),
              titular: metodoPago.titular,
              cuotas: metodoPago.cuotas
            };
            toastService.success('💳 Tarjeta guardada exitosamente');
          } catch (error) {
            console.error('❌ Error al guardar método de pago:', error);
            console.error('❌ Response completo:', error.response);
            console.error('❌ Response.data:', error.response?.data);
            console.error('❌ Mensaje de error:', error.response?.data?.message || error.response?.data?.error);
            
            const mensajeError = error.response?.data?.message 
              || error.response?.data?.error 
              || error.message
              || 'Error desconocido';
            
            console.error('❌ Mensaje final:', mensajeError);
            toastService.warning(`No se pudo guardar la tarjeta, pero el pedido continuará`);
            // Continuar con datos de tarjeta temporal
            metodoPagoParaPedido = {
              tipo: metodoPago.tipo,
              ultimos4Digitos: metodoPago.numeroTarjeta.slice(-4),
              titular: metodoPago.titular,
              cuotas: metodoPago.cuotas
            };
          }
        } else {
          // No guardar, usar datos temporales
          metodoPagoParaPedido = {
            tipo: metodoPago.tipo,
            ultimos4Digitos: metodoPago.numeroTarjeta.slice(-4),
            titular: metodoPago.titular,
            cuotas: metodoPago.cuotas
          };
        }
      }

      const pedidoPayload = {
        comprador: user._id,
        items: cartItems.map(item => ({ 
          productoId: item._id || item.id, 
          cantidad: item.quantity, 
          precioUnitario: item.precio 
        })),
        total: calcularTotal(),
        moneda: 'ARS',
        direccionEntrega: {
          calle: direccion.calle,
          altura: direccion.altura,
          piso: direccion.piso || '',
          departamento: direccion.departamento || '',
          codigoPostal: direccion.codigoPostal,
          ciudad: direccion.ciudad,
          provincia: direccion.provincia,
          pais: direccion.pais
        },
        metodoPago: metodoPagoParaPedido
      };

     const createdResponse = await createPedido(pedidoPayload);
     const pedidoCreado = createdResponse.data || createdResponse; // El backend devuelve { data: pedido }
      clearCart();
      setLoading(false);
      toastService.success('¡Pedido realizado exitosamente!');
      const numeroMostrado = pedidoCreado.numeroPedido || pedidoCreado._id || pedidoCreado.id;
      router.push('/pedido-confirmado?id=' + numeroMostrado);
    } catch (err) {
      console.error('Error al crear pedido:', err);
      toastService.error(err.response?.data?.message || 'No se pudo crear el pedido. Intenta nuevamente.');
      setLoading(false);
    }
  };

  // Efecto para detectar marca inicial
  useEffect(() => {
    if (metodoPago.numeroTarjeta) {
      const marca = detectarMarcaTarjeta(metodoPago.numeroTarjeta);
      setMarcaTarjeta(marca);
    }
  }, []);

  const opcionesCuotas = [
    { valor: 1, texto: '1 cuota sin interés' },
    { valor: 3, texto: '3 cuotas sin interés' },
    { valor: 6, texto: '6 cuotas sin interés' },
    { valor: 9, texto: '9 cuotas - Recargo 15%' },
    { valor: 12, texto: '12 cuotas - Recargo 25%' }
  ];

  if (!user) return null;

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Stack spacing={3}>
            <Typography variant="h6" gutterBottom>
              📍 Dirección de Entrega
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Calle"
                  name="calle"
                  value={direccion.calle}
                  onChange={handleDireccionChange}
                  required
                  error={!!erroresDireccion.calle}
                  helperText={erroresDireccion.calle}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Altura"
                  name="altura"
                  value={direccion.altura}
                  onChange={handleDireccionChange}
                  required
                  error={!!erroresDireccion.altura}
                  helperText={erroresDireccion.altura}
                />
              </Grid>
              <Grid item xs={6} sm={6}>
                <TextField
                  fullWidth
                  label="Piso (opcional)"
                  name="piso"
                  value={direccion.piso}
                  onChange={handleDireccionChange}
                />
              </Grid>
              <Grid item xs={6} sm={6}>
                <TextField
                  fullWidth
                  label="Depto (opcional)"
                  name="departamento"
                  value={direccion.departamento}
                  onChange={handleDireccionChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Ciudad"
                  name="ciudad"
                  value={direccion.ciudad}
                  onChange={handleDireccionChange}
                  required
                  error={!!erroresDireccion.ciudad}
                  helperText={erroresDireccion.ciudad}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Provincia"
                  name="provincia"
                  value={direccion.provincia}
                  onChange={handleDireccionChange}
                  required
                  error={!!erroresDireccion.provincia}
                  helperText={erroresDireccion.provincia}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Código Postal"
                  name="codigoPostal"
                  value={direccion.codigoPostal}
                  onChange={handleDireccionChange}
                  required
                  error={!!erroresDireccion.codigoPostal}
                  helperText={erroresDireccion.codigoPostal || 'Ej: 1234 o C1234ABC'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="País"
                  name="pais"
                  value={direccion.pais}
                  onChange={handleDireccionChange}
                  disabled
                />
              </Grid>
            </Grid>
          </Stack>
        );

      case 1:
        return (
          <Stack spacing={3}>
            <Typography variant="h6" gutterBottom>
              💳 Método de Pago
            </Typography>

            {loadingMetodosPago ? (
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Cargando tarjetas guardadas...
                </Typography>
              </Box>
            ) : metodosPagoGuardados.length > 0 ? (
              <Box>
                <Typography variant="subtitle2" gutterBottom>
                  Tarjetas guardadas
                </Typography>
                <Stack spacing={1}>
                  {metodosPagoGuardados.map((metodo) => {
                    // Comparar IDs de forma segura (pueden ser _id o id)
                    const metodoId = metodo._id || metodo.id;
                    const seleccionadoId = metodoPagoSeleccionado?._id || metodoPagoSeleccionado?.id;
                    const estaSeleccionada = usarTarjetaGuardada && seleccionadoId === metodoId;
                    
                    console.log('🔍 Comparando:', { metodoId, seleccionadoId, estaSeleccionada, usarTarjetaGuardada });
                    
                    return (
                      <Card
                        key={metodoId}
                        variant="outlined"
                        sx={{
                          cursor: 'pointer',
                          border: estaSeleccionada ? 2 : 1,
                          borderColor: estaSeleccionada ? 'primary.main' : 'divider',
                          bgcolor: estaSeleccionada ? 'action.selected' : 'transparent',
                        }}
                        onClick={() => handleSeleccionarTarjetaGuardada(metodo)}
                      >
                        <CardContent sx={{ py: 1.5 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box sx={{ flex: 1 }}>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <Typography variant="body2" fontWeight={600}>
                                  {metodo.marca || (metodo.tipo === 'CREDITO' ? 'Tarjeta de Crédito' : 'Tarjeta de Débito')}
                                </Typography>
                                {metodo.predeterminado && (
                                  <Chip label="Predeterminada" size="small" color="primary" sx={{ height: 20 }} />
                                )}
                              </Stack>
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                **** **** **** {metodo.ultimos4Digitos}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Titular: {metodo.titular}
                              </Typography>
                              {metodo.vencimiento && (
                                <Typography variant="caption" color="text.secondary" sx={{ ml: 2 }}>
                                  Vence: {metodo.vencimiento}
                                </Typography>
                              )}
                            </Box>
                            <Radio checked={estaSeleccionada} />
                          </Stack>
                        </CardContent>
                      </Card>
                    );
                  })}
                </Stack>
                <Divider sx={{ my: 2 }}>
                  <Chip 
                    label="O usa una nueva tarjeta" 
                    size="small" 
                    onClick={handleUsarNuevaTarjeta}
                    sx={{ cursor: 'pointer' }}
                  />
                </Divider>
              </Box>
            ) : null}

            {!usarTarjetaGuardada && (
              <>
                <FormControl component="fieldset">
                  <FormLabel component="legend">Tipo de Tarjeta</FormLabel>
                  <RadioGroup
                    row
                    name="tipo"
                    value={metodoPago.tipo}
                    onChange={handlePagoChange}
                  >
                    <FormControlLabel value="CREDITO" control={<Radio />} label="💳 Crédito" />
                    <FormControlLabel value="DEBITO" control={<Radio />} label="💳 Débito" />
                  </RadioGroup>
                </FormControl>

                <TextField
                  fullWidth
                  label="Número de Tarjeta"
                  name="numeroTarjeta"
                  value={metodoPago.numeroTarjeta}
                  onChange={handlePagoChange}
                  placeholder="1234 5678 9012 3456"
                  inputProps={{ maxLength: 23 }}
                  required
                  error={!!erroresPago.numeroTarjeta}
                  helperText={erroresPago.numeroTarjeta || (marcaTarjeta && marcaTarjeta.tipo !== 'unknown' ? `${marcaTarjeta.nombre}` : '')}
                  InputProps={{
                    startAdornment: marcaTarjeta && marcaTarjeta.tipo !== 'unknown' ? (
                      <InputAdornment position="start">
                        <CreditCardIcon sx={{ color: marcaTarjeta.color }} />
                      </InputAdornment>
                    ) : null,
                  }}
                />

                <TextField
                  fullWidth
                  label="Titular de la Tarjeta"
                  name="titular"
                  value={metodoPago.titular}
                  onChange={handlePagoChange}
                  placeholder="Como aparece en la tarjeta"
                  required
                  error={!!erroresPago.titular}
                  helperText={erroresPago.titular || 'Solo letras y espacios'}
                />

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Vencimiento"
                      name="vencimiento"
                      value={metodoPago.vencimiento}
                      onChange={handlePagoChange}
                      placeholder="MM/YY"
                      inputProps={{ maxLength: 5 }}
                      required
                      error={!!erroresPago.vencimiento}
                      helperText={erroresPago.vencimiento}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label={`CVV${marcaTarjeta?.cvvLength === 4 ? ' (4 dígitos)' : ''}`}
                      name="cvv"
                      type="password"
                      value={metodoPago.cvv}
                      onChange={handlePagoChange}
                      placeholder={marcaTarjeta?.cvvLength === 4 ? '1234' : '123'}
                      inputProps={{ maxLength: marcaTarjeta?.cvvLength || 4 }}
                      required
                      error={!!erroresPago.cvv}
                      helperText={erroresPago.cvv}
                    />
                  </Grid>
                </Grid>

                {metodoPago.tipo === 'CREDITO' && (
                  <TextField
                    fullWidth
                    select
                    label="Cuotas"
                    name="cuotas"
                    value={metodoPago.cuotas}
                    onChange={handlePagoChange}
                  >
                    {opcionesCuotas.map((opcion) => (
                      <MenuItem key={opcion.valor} value={opcion.valor}>
                        {opcion.texto}
                      </MenuItem>
                    ))}
                  </TextField>
                )}

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={metodoPago.guardar}
                      onChange={handlePagoChange}
                      name="guardar"
                    />
                  }
                  label="Guardar esta tarjeta para futuras compras"
                />
              </>
            )}

            {usarTarjetaGuardada && metodoPagoSeleccionado && (
              <Alert severity="success">
                <Typography variant="body2">
                  <strong>Tarjeta seleccionada:</strong> {metodoPagoSeleccionado.marca || 'Tarjeta'} terminada en {metodoPagoSeleccionado.ultimos4Digitos}
                </Typography>
              </Alert>
            )}
          </Stack>
        );

      case 2:
        return (
          <Stack spacing={3}>
            <Alert severity="success" icon={<CheckCircleIcon />}>
              <Typography variant="h6" gutterBottom>
                ¡Todo listo para finalizar tu compra!
              </Typography>
              <Typography variant="body2">
                Revisa los detalles de tu pedido antes de confirmar
              </Typography>
            </Alert>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                📍 Dirección de Entrega
              </Typography>
              <Typography variant="body2">
                {direccion.calle} {direccion.altura}
                {direccion.piso && `, Piso ${direccion.piso}`}
                {direccion.departamento && `, Depto ${direccion.departamento}`}
              </Typography>
              <Typography variant="body2">
                {direccion.ciudad}, {direccion.provincia} ({direccion.codigoPostal})
              </Typography>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                💳 Método de Pago
              </Typography>
              {usarTarjetaGuardada && metodoPagoSeleccionado ? (
                <Box>
                  <Typography variant="body2">
                    {metodoPagoSeleccionado.marca || (metodoPagoSeleccionado.tipo === 'CREDITO' ? 'Tarjeta de Crédito' : 'Tarjeta de Débito')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Terminada en {metodoPagoSeleccionado.ultimos4Digitos}
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Typography variant="body2">
                    {metodoPago.tipo === 'CREDITO' ? 'Tarjeta de Crédito' : 'Tarjeta de Débito'} 
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Terminada en {metodoPago.numeroTarjeta.slice(-4)}
                    {metodoPago.tipo === 'CREDITO' && ` - ${metodoPago.cuotas} cuota(s)`}
                  </Typography>
                </Box>
              )}
            </Paper>

            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                🛒 Productos ({cartItems.length})
              </Typography>
              <List disablePadding>
                {cartItems.map((item) => (
                  <ListItem key={item._id} disableGutters>
                    <ListItemText
                      primary={item.titulo || item.nombre}
                      secondary={`Cantidad: ${item.quantity}`}
                    />
                    <Typography variant="body2" fontWeight={600}>
                      ${(item.precio * item.quantity).toLocaleString('es-AR')}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Stack>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Head>
        <title>Checkout - Tienda Sol</title>
      </Head>

      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Header />

        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Grid container spacing={3}>
            {/* Contenido Principal */}
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Typography variant="h5" component="h1" gutterBottom fontWeight={600}>
                  Finalizar Compra
                </Typography>

                <Stepper activeStep={activeStep} sx={{ my: 4 }}>
                  {steps.map((label, index) => (
                    <Step key={label}>
                      <StepLabel
                        StepIconComponent={() => (
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: index <= activeStep ? 'primary.main' : 'grey.300',
                              color: 'white',
                              fontWeight: 600,
                            }}
                          >
                            {index < activeStep ? '✓' : index + 1}
                          </Box>
                        )}
                      >
                        {label}
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>

                {renderStepContent(activeStep)}

                <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
                  {activeStep > 0 && (
                    <Button
                      onClick={handleBack}
                      startIcon={<ArrowBackIcon />}
                      variant="outlined"
                    >
                      Atrás
                    </Button>
                  )}
                  <Box sx={{ flex: 1 }} />
                  {activeStep < steps.length - 1 ? (
                    <Button
                      variant="contained"
                      onClick={handleNext}
                      endIcon={<ArrowForwardIcon />}
                    >
                      Continuar
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      onClick={handleFinalizarCompra}
                      disabled={loading}
                      endIcon={<CheckCircleIcon />}
                    >
                      {loading ? 'Procesando...' : 'Confirmar Pedido'}
                    </Button>
                  )}
                </Stack>
              </Paper>
            </Grid>

            {/* Resumen del Pedido */}
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 3,
                  position: 'sticky',
                  top: 80,
                }}
              >
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Resumen del Pedido
                </Typography>

                <Stack spacing={2} sx={{ my: 2 }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2">
                      Subtotal ({cartItems.length} productos):
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      ${calcularSubtotal().toLocaleString('es-AR')}
                    </Typography>
                  </Stack>

                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2">Envío:</Typography>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      color={calcularEnvio() === 0 ? 'success.main' : 'text.primary'}
                    >
                      {calcularEnvio() === 0 ? '¡Gratis! 🎉' : `$${calcularEnvio().toLocaleString('es-AR')}`}
                    </Typography>
                  </Stack>

                  <Divider />

                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="h6" fontWeight={700}>
                      Total:
                    </Typography>
                    <Typography variant="h6" fontWeight={700} color="primary">
                      ${calcularTotal().toLocaleString('es-AR')}
                    </Typography>
                  </Stack>
                </Stack>

                {calcularSubtotal() < 50000 && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Te faltan <strong>${(50000 - calcularSubtotal()).toLocaleString('es-AR')}</strong> para envío gratis
                  </Alert>
                )}
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
};

export default Checkout;
