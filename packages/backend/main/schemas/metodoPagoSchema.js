import mongoose from 'mongoose';
import crypto from 'crypto';

const { Schema, model } = mongoose;

// Configuración de encriptación
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex'); // 32 bytes para AES-256
const IV_LENGTH = 16; // Para AES, IV siempre es 16 bytes

/**
 * Encripta un texto usando AES-256-CBC
 * @param {string} text - Texto a encriptar
 * @returns {string} - Texto encriptado en formato 'iv:encryptedData'
 */
function encrypt(text) {
  if (!text) return null;
  
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    'aes-256-cbc', 
    Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex'), 
    iv
  );
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return `${iv.toString('hex')}:${encrypted}`;
}

/**
 * Desencripta un texto encriptado con AES-256-CBC
 * @param {string} text - Texto encriptado en formato 'iv:encryptedData'
 * @returns {string} - Texto desencriptado
 */
function decrypt(text) {
  if (!text) return null;
  
  const parts = text.split(':');
  if (parts.length !== 2) return null;
  
  const iv = Buffer.from(parts[0], 'hex');
  const encryptedText = Buffer.from(parts[1], 'hex');
  
  const decipher = crypto.createDecipheriv(
    'aes-256-cbc',
    Buffer.from(ENCRYPTION_KEY.slice(0, 64), 'hex'),
    iv
  );
  
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * Schema para almacenar métodos de pago de manera segura
 * Los datos sensibles se encriptan antes de guardar en la base de datos
 */
const metodoPagoSchema = new Schema({
  usuario: { 
    type: Schema.Types.ObjectId, 
    ref: 'Usuario', 
    required: true,
    index: true // Índice para búsquedas rápidas por usuario
  },
  
  tipo: { 
    type: String, 
    enum: ['CREDITO', 'DEBITO'], 
    required: true 
  },
  
  // Marca de la tarjeta (Visa, Mastercard, etc.)
  marca: {
    type: String,
    enum: ['Visa', 'Mastercard', 'American Express', 'Discover', 'Diners Club', 'JCB', 'Maestro', 'UnionPay', 'Desconocida'],
    default: 'Desconocida'
  },
  
  // Número de tarjeta ENCRIPTADO
  numeroTarjetaEncriptado: { 
    type: String, 
    required: true,
    select: false // No se devuelve en consultas por defecto
  },
  
  // Últimos 4 dígitos (sin encriptar para mostrar al usuario)
  ultimos4Digitos: { 
    type: String, 
    required: true,
    match: /^\d{4}$/
  },
  
  // Titular de la tarjeta
  titular: { 
    type: String, 
    required: true 
  },
  
  // Fecha de vencimiento ENCRIPTADA
  vencimientoEncriptado: { 
    type: String, 
    required: true,
    select: false // No se devuelve en consultas por defecto
  },
  
  // CVV ENCRIPTADO
  cvvEncriptado: { 
    type: String, 
    required: true,
    select: false // NUNCA se devuelve en consultas
  },
  
  // Indica si es el método de pago principal/predeterminado
  predeterminado: {
    type: Boolean,
    default: false
  },
  
  // Fecha de última verificación (para validar vencimiento)
  ultimaVerificacion: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Índice compuesto para búsquedas eficientes
metodoPagoSchema.index({ usuario: 1, predeterminado: 1 });

/**
 * Método para encriptar y guardar los datos sensibles
 * @param {string} numeroTarjeta - Número completo de la tarjeta
 * @param {string} vencimiento - Fecha de vencimiento (MM/YY)
 * @param {string} cvv - Código de seguridad
 */
metodoPagoSchema.methods.guardarDatosSensibles = function(numeroTarjeta, vencimiento, cvv) {
  // Encriptar datos sensibles
  this.numeroTarjetaEncriptado = encrypt(numeroTarjeta);
  this.vencimientoEncriptado = encrypt(vencimiento);
  this.cvvEncriptado = encrypt(cvv);
  
  // Guardar últimos 4 dígitos sin encriptar
  this.ultimos4Digitos = numeroTarjeta.slice(-4);
};

/**
 * Método para obtener el número de tarjeta desencriptado
 * ⚠️ USAR CON PRECAUCIÓN - Solo para procesar pagos
 * @returns {string} - Número de tarjeta desencriptado
 */
metodoPagoSchema.methods.obtenerNumeroTarjeta = function() {
  return decrypt(this.numeroTarjetaEncriptado);
};

/**
 * Método para obtener la fecha de vencimiento desencriptada
 * @returns {string} - Fecha de vencimiento (MM/YY)
 */
metodoPagoSchema.methods.obtenerVencimiento = function() {
  return decrypt(this.vencimientoEncriptado);
};

/**
 * Método para obtener el CVV desencriptado
 * ⚠️ USAR CON PRECAUCIÓN - Solo para procesar pagos
 * @returns {string} - CVV desencriptado
 */
metodoPagoSchema.methods.obtenerCVV = function() {
  return decrypt(this.cvvEncriptado);
};

/**
 * Método para verificar si la tarjeta está vencida
 * @returns {boolean} - true si está vencida
 */
metodoPagoSchema.methods.estaVencida = function() {
  const vencimiento = this.obtenerVencimiento();
  if (!vencimiento) return true;
  
  const [mes, anio] = vencimiento.split('/').map(Number);
  const anioCompleto = anio < 100 ? 2000 + anio : anio;
  
  const fechaVencimiento = new Date(anioCompleto, mes, 0); // Último día del mes
  const ahora = new Date();
  
  return fechaVencimiento < ahora;
};

/**
 * Método para establecer esta tarjeta como predeterminada
 * y quitar el flag de las demás tarjetas del usuario
 */
metodoPagoSchema.methods.establecerComoPredeterminada = function() {
  return this.model('MetodoPago')
    .updateMany(
      { usuario: this.usuario, _id: { $ne: this._id } },
      { predeterminado: false }
    )
    .then(() => {
      this.predeterminado = true;
      return this.save();
    });
};

/**
 * Virtual para devolver información segura de la tarjeta
 * (sin datos sensibles)
 */
metodoPagoSchema.virtual('infoSegura').get(function() {
  return {
    id: this._id,
    tipo: this.tipo,
    marca: this.marca,
    ultimos4Digitos: this.ultimos4Digitos,
    titular: this.titular,
    predeterminado: this.predeterminado,
    estaVencida: this.estaVencida()
  };
});

/**
 * Transformación del JSON para no exponer datos sensibles
 */
metodoPagoSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    // Eliminar campos encriptados del JSON
    delete ret.numeroTarjetaEncriptado;
    delete ret.vencimientoEncriptado;
    delete ret.cvvEncriptado;
    delete ret.__v;
    return ret;
  }
});

metodoPagoSchema.set('toObject', {
  virtuals: true,
  transform: (doc, ret) => {
    // Eliminar campos encriptados del objeto
    delete ret.numeroTarjetaEncriptado;
    delete ret.vencimientoEncriptado;
    delete ret.cvvEncriptado;
    delete ret.__v;
    return ret;
  }
});

export const MetodoPagoModel = model('MetodoPago', metodoPagoSchema);

// Exportar funciones de encriptación para testing (opcional)
export { encrypt, decrypt };
