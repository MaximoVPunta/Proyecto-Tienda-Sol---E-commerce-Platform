import { MetodoPagoModel } from '../schemas/metodoPagoSchema.js';

/**
 * Repositorio para gestionar métodos de pago
 * Utiliza promesas con .then() y .catch() en lugar de async/await
 */
class MetodoPagoRepository {
  /**
   * Crea un nuevo método de pago encriptado
   * @param {Object} datosTarjeta - Datos de la tarjeta
   * @param {string} datosTarjeta.usuarioId - ID del usuario
   * @param {string} datosTarjeta.tipo - CREDITO o DEBITO
   * @param {string} datosTarjeta.marca - Marca de la tarjeta
   * @param {string} datosTarjeta.numeroTarjeta - Número completo
   * @param {string} datosTarjeta.titular - Nombre del titular
   * @param {string} datosTarjeta.vencimiento - MM/YY
   * @param {string} datosTarjeta.cvv - Código de seguridad
   * @param {boolean} datosTarjeta.predeterminado - Si es el método predeterminado
   * @returns {Promise<Object>} - Método de pago creado (sin datos sensibles)
   */
  crear(datosTarjeta) {
    const { usuarioId, tipo, marca, numeroTarjeta, titular, vencimiento, cvv, predeterminado = false } = datosTarjeta;

    // Si es predeterminado, quitar el flag de las demás tarjetas
    const actualizarExistentes = predeterminado
      ? MetodoPagoModel.updateMany(
          { usuario: usuarioId },
          { predeterminado: false }
        )
      : Promise.resolve();

    return actualizarExistentes
      .then(() => {
        // Crear el método de pago
        const metodoPago = new MetodoPagoModel({
          usuario: usuarioId,
          tipo,
          marca,
          titular,
          predeterminado
        });

        // Encriptar y guardar datos sensibles
        metodoPago.guardarDatosSensibles(numeroTarjeta, vencimiento, cvv);

        return metodoPago.save();
      })
      .then(metodoPago => {
        // Devolver solo información segura
        return metodoPago.infoSegura;
      });
  }

  /**
   * Obtiene todos los métodos de pago de un usuario
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Array>} - Lista de métodos de pago (sin datos sensibles)
   */
  findByUsuario(usuarioId) {
    return MetodoPagoModel.find({ usuario: usuarioId })
      .sort({ predeterminado: -1, createdAt: -1 }) // Predeterminado primero, luego más recientes
      .then(metodosPago => {
        return metodosPago.map(mp => mp.infoSegura);
      });
  }

  /**
   * Obtiene un método de pago por ID
   * INCLUYE datos encriptados para procesar pagos
   * @param {string} metodoPagoId - ID del método de pago
   * @param {boolean} conDatosSensibles - Si se deben incluir datos sensibles
   * @returns {Promise<Object>} - Método de pago
   */
  findById(metodoPagoId, conDatosSensibles = false) {
    let query = MetodoPagoModel.findById(metodoPagoId);

    // Si se necesitan datos sensibles, incluirlos
    if (conDatosSensibles) {
      query = query.select('+numeroTarjetaEncriptado +vencimientoEncriptado +cvvEncriptado');
    }

    return query
      .then(metodoPago => {
        if (!metodoPago) {
          return null;
        }

        // Si no se pidieron datos sensibles, devolver info segura
        if (!conDatosSensibles) {
          return metodoPago.infoSegura;
        }

        // Devolver con métodos para desencriptar
        return metodoPago;
      });
  }

  /**
   * Obtiene el método de pago predeterminado de un usuario
   * @param {string} usuarioId - ID del usuario
   * @param {boolean} conDatosSensibles - Si se deben incluir datos sensibles
   * @returns {Promise<Object|null>} - Método de pago predeterminado o null
   */
  findPredeterminadoByUsuario(usuarioId, conDatosSensibles = false) {
    let query = MetodoPagoModel.findOne({ usuario: usuarioId, predeterminado: true });

    if (conDatosSensibles) {
      query = query.select('+numeroTarjetaEncriptado +vencimientoEncriptado +cvvEncriptado');
    }

    return query
      .then(metodoPago => {
        if (!metodoPago) {
          return null;
        }

        return conDatosSensibles ? metodoPago : metodoPago.infoSegura;
      });
  }

  /**
   * Establece un método de pago como predeterminado
   * @param {string} metodoPagoId - ID del método de pago
   * @param {string} usuarioId - ID del usuario (para verificar propiedad)
   * @returns {Promise<Object>} - Método de pago actualizado
   */
  establecerPredeterminado(metodoPagoId, usuarioId) {
    return MetodoPagoModel.findOne({
      _id: metodoPagoId,
      usuario: usuarioId
    })
      .then(metodoPago => {
        if (!metodoPago) {
          throw new Error('Método de pago no encontrado o no pertenece al usuario');
        }

        return metodoPago.establecerComoPredeterminada();
      })
      .then(metodoPago => {
        return metodoPago.infoSegura;
      });
  }

  /**
   * Elimina un método de pago
   * @param {string} metodoPagoId - ID del método de pago
   * @param {string} usuarioId - ID del usuario (para verificar propiedad)
   * @returns {Promise<boolean>} - true si se eliminó correctamente
   */
  eliminar(metodoPagoId, usuarioId) {
    return MetodoPagoModel.deleteOne({
      _id: metodoPagoId,
      usuario: usuarioId
    })
      .then(resultado => {
        return resultado.deletedCount > 0;
      });
  }

  /**
   * Verifica si una tarjeta ya está registrada (por últimos 4 dígitos)
   * @param {string} usuarioId - ID del usuario
   * @param {string} ultimos4Digitos - Últimos 4 dígitos
   * @returns {Promise<boolean>} - true si ya existe
   */
  existeTarjeta(usuarioId, ultimos4Digitos) {
    return MetodoPagoModel.countDocuments({
      usuario: usuarioId,
      ultimos4Digitos
    })
      .then(count => {
        return count > 0;
      });
  }

  /**
   * Obtiene estadísticas de métodos de pago de un usuario
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Object>} - Estadísticas
   */
  obtenerEstadisticas(usuarioId) {
    return MetodoPagoModel.find({ usuario: usuarioId })
      .then(metodosPago => {
        const total = metodosPago.length;
        const vencidas = metodosPago.filter(mp => mp.estaVencida()).length;
        const activas = total - vencidas;
        const porTipo = metodosPago.reduce((acc, mp) => {
          acc[mp.tipo] = (acc[mp.tipo] || 0) + 1;
          return acc;
        }, {});
        const porMarca = metodosPago.reduce((acc, mp) => {
          acc[mp.marca] = (acc[mp.marca] || 0) + 1;
          return acc;
        }, {});

        return {
          total,
          activas,
          vencidas,
          porTipo,
          porMarca
        };
      });
  }

  /**
   * Limpia métodos de pago vencidos (opcional)
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<number>} - Cantidad de métodos eliminados
   */
  eliminarVencidos(usuarioId) {
    return MetodoPagoModel.find({ usuario: usuarioId })
      .then(metodosPago => {
        // Filtrar solo las vencidas y eliminar en paralelo
        const eliminaciones = metodosPago
          .filter(mp => mp.estaVencida())
          .map(mp => mp.deleteOne());

        return Promise.all(eliminaciones);
      })
      .then(resultados => {
        return resultados.length; // Cantidad eliminada
      });
  }
}

export default new MetodoPagoRepository();
