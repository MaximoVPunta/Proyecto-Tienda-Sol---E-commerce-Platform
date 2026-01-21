/**
 * Utilidades de validación de tarjetas de crédito/débito
 */
export const detectarMarcaTarjeta = (numero) => {
  const limpio = numero.replace(/\s/g, '');
  
  // Visa: empieza con 4
  if (/^4/.test(limpio)) {
    return {
      tipo: 'visa',
      nombre: 'Visa',
      icon: '💳',
      color: '#1A1F71',
      longitudValida: [13, 16, 19]
    };
  }
  
  // Mastercard: 51-55 o 2221-2720
  if (/^5[1-5]/.test(limpio) || /^2(22[1-9]|2[3-9][0-9]|[3-6][0-9]{2}|7[0-1][0-9]|720)/.test(limpio)) {
    return {
      tipo: 'mastercard',
      nombre: 'Mastercard',
      icon: '💳',
      color: '#EB001B',
      longitudValida: [16]
    };
  }
  
  // American Express: 34 o 37
  if (/^3[47]/.test(limpio)) {
    return {
      tipo: 'amex',
      nombre: 'American Express',
      icon: '💳',
      color: '#006FCF',
      longitudValida: [15],
      cvvLength: 4
    };
  }
  
  // Discover: 6011, 622126-622925, 644-649, 65
  if (/^6011|^64[4-9]|^65|^622(1(2[6-9]|[3-9][0-9])|[2-8][0-9]{2}|9([0-1][0-9]|2[0-5]))/.test(limpio)) {
    return {
      tipo: 'discover',
      nombre: 'Discover',
      icon: '💳',
      color: '#FF6000',
      longitudValida: [16, 19]
    };
  }
  
  // Diners Club: 36, 38, 300-305
  if (/^3(0[0-5]|[68])/.test(limpio)) {
    return {
      tipo: 'diners',
      nombre: 'Diners Club',
      icon: '💳',
      color: '#0079BE',
      longitudValida: [14, 16, 19]
    };
  }
  
  // JCB: 3528-3589
  if (/^35(2[89]|[3-8][0-9])/.test(limpio)) {
    return {
      tipo: 'jcb',
      nombre: 'JCB',
      icon: '💳',
      color: '#0E4C96',
      longitudValida: [16, 19]
    };
  }
  
  // Maestro: 5018, 5020, 5038, 5893, 6304, 6759, 6761, 6762, 6763
  if (/^(5018|5020|5038|5893|6304|6759|676[1-3])/.test(limpio)) {
    return {
      tipo: 'maestro',
      nombre: 'Maestro',
      icon: '💳',
      color: '#0099CC',
      longitudValida: [12, 13, 14, 15, 16, 17, 18, 19]
    };
  }
  
  // UnionPay: 62
  if (/^62/.test(limpio)) {
    return {
      tipo: 'unionpay',
      nombre: 'UnionPay',
      icon: '💳',
      color: '#E21836',
      longitudValida: [16, 17, 18, 19]
    };
  }
  
  // Tarjeta desconocida
  return {
    tipo: 'unknown',
    nombre: 'Desconocida',
    icon: '💳',
    color: '#999999',
    longitudValida: [13, 14, 15, 16, 17, 18, 19]
  };
};


export const validarLuhn = (numero) => {
  const limpio = numero.replace(/\s/g, '');
  
  // Debe ser solo números
  if (!/^\d+$/.test(limpio)) {
    return false;
  }
  
  // Debe tener al menos 13 dígitos
  if (limpio.length < 13) {
    return false;
  }
  
  let suma = 0;
  let alternar = false;
  
  // Recorrer de derecha a izquierda
  for (let i = limpio.length - 1; i >= 0; i--) {
    let digito = parseInt(limpio.charAt(i), 10);
    
    if (alternar) {
      digito *= 2;
      if (digito > 9) {
        digito -= 9;
      }
    }
    
    suma += digito;
    alternar = !alternar;
  }
  
  return (suma % 10) === 0;
};

/**
 * Valida la longitud del número según el tipo de tarjeta
 */
export const validarLongitudTarjeta = (numero, marcaTarjeta) => {
  const limpio = numero.replace(/\s/g, '');
  return marcaTarjeta.longitudValida.includes(limpio.length);
};

/**
 * Formatea el número de tarjeta con espacios
 */
export const formatearNumeroTarjeta = (numero) => {
  const limpio = numero.replace(/\s/g, '');
  const marca = detectarMarcaTarjeta(limpio);
  
  // American Express: XXXX XXXXXX XXXXX
  if (marca.tipo === 'amex') {
    const grupos = limpio.match(/(\d{1,4})(\d{1,6})?(\d{1,5})?/);
    if (grupos) {
      return [grupos[1], grupos[2], grupos[3]].filter(Boolean).join(' ');
    }
  }
  
  // Diners Club: XXXX XXXXXX XXXX
  if (marca.tipo === 'diners') {
    const grupos = limpio.match(/(\d{1,4})(\d{1,6})?(\d{1,4})?/);
    if (grupos) {
      return [grupos[1], grupos[2], grupos[3]].filter(Boolean).join(' ');
    }
  }
  
  // Otros: XXXX XXXX XXXX XXXX
  const grupos = limpio.match(/.{1,4}/g);
  return grupos ? grupos.join(' ') : limpio;
};

/**
 * Valida el formato de fecha de vencimiento MM/YY
 */
export const validarFechaVencimiento = (fecha) => {
  const limpio = fecha.replace(/\s/g, '');
  
  // Formato MM/YY o MM/YYYY
  if (!/^\d{2}\/\d{2,4}$/.test(limpio)) {
    return { valido: false, mensaje: 'Formato inválido (MM/YY)' };
  }
  
  const [mes, anio] = limpio.split('/').map(Number);
  
  // Validar mes
  if (mes < 1 || mes > 12) {
    return { valido: false, mensaje: 'Mes inválido' };
  }
  
  // Obtener año completo
  const anioActual = new Date().getFullYear();
  const anioCompleto = anio.toString().length === 2 ? 2000 + anio : anio;
  
  // Validar año no sea pasado
  if (anioCompleto < anioActual) {
    return { valido: false, mensaje: 'Tarjeta vencida' };
  }
  
  // Si es el año actual, validar que no sea un mes pasado
  if (anioCompleto === anioActual) {
    const mesActual = new Date().getMonth() + 1;
    if (mes < mesActual) {
      return { valido: false, mensaje: 'Tarjeta vencida' };
    }
  }
  
  return { valido: true, mensaje: '' };
};

/**
 * Formatea la fecha de vencimiento automáticamente
 */
export const formatearFechaVencimiento = (valor) => {
  const limpio = valor.replace(/\D/g, '');
  
  if (limpio.length >= 2) {
    return limpio.slice(0, 2) + '/' + limpio.slice(2, 4);
  }
  
  return limpio;
};

/**
 * Valida el CVV según el tipo de tarjeta
 */
export const validarCVV = (cvv, marcaTarjeta) => {
  const longitudEsperada = marcaTarjeta.cvvLength || 3;
  
  if (!/^\d+$/.test(cvv)) {
    return { valido: false, mensaje: 'Solo números' };
  }
  
  if (cvv.length !== longitudEsperada) {
    return { 
      valido: false, 
      mensaje: `Debe tener ${longitudEsperada} dígitos` 
    };
  }
  
  return { valido: true, mensaje: '' };
};

/**
 * Valida el nombre del titular (solo letras y espacios)
 */
export const validarTitular = (nombre) => {
  if (!nombre.trim()) {
    return { valido: false, mensaje: 'El titular es requerido' };
  }
  
  if (nombre.length < 3) {
    return { valido: false, mensaje: 'Mínimo 3 caracteres' };
  }
  
  if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(nombre)) {
    return { valido: false, mensaje: 'Solo letras y espacios' };
  }
  
  return { valido: true, mensaje: '' };
};

/**
 * Validación completa de tarjeta
 */
export const validarTarjetaCompleta = (tarjeta) => {
  const errores = {};
  const marca = detectarMarcaTarjeta(tarjeta.numeroTarjeta);
  
  // Validar número
  const numeroLimpio = tarjeta.numeroTarjeta.replace(/\s/g, '');
  if (!numeroLimpio) {
    errores.numeroTarjeta = 'El número de tarjeta es requerido';
  } else if (!validarLuhn(numeroLimpio)) {
    errores.numeroTarjeta = 'Número de tarjeta inválido';
  } else if (!validarLongitudTarjeta(numeroLimpio, marca)) {
    errores.numeroTarjeta = `Debe tener ${marca.longitudValida.join(' o ')} dígitos`;
  }
  
  // Validar titular
  const resultadoTitular = validarTitular(tarjeta.titular);
  if (!resultadoTitular.valido) {
    errores.titular = resultadoTitular.mensaje;
  }
  
  // Validar vencimiento
  const resultadoVencimiento = validarFechaVencimiento(tarjeta.vencimiento);
  if (!resultadoVencimiento.valido) {
    errores.vencimiento = resultadoVencimiento.mensaje;
  }
  
  // Validar CVV
  const resultadoCVV = validarCVV(tarjeta.cvv, marca);
  if (!resultadoCVV.valido) {
    errores.cvv = resultadoCVV.mensaje;
  }
  
  return {
    valido: Object.keys(errores).length === 0,
    errores,
    marca
  };
};
