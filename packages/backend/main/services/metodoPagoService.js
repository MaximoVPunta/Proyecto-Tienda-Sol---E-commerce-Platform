import metodoPagoRepository from '../repository/metodoPagoRepository.js';
import { UsuarioModel } from '../schemas/usuarioSchemas.js';
import ApiError from '../errors/ApiError.js';

class MetodoPagoService {
  /**
   * Agrega un nuevo método de pago encriptado
   * @param {string} usuarioId - ID del usuario
   * @param {Object} datosTarjeta - Datos de la tarjeta
   * @returns {Promise<Object>} - Método de pago creado (sin datos sensibles)
   */
  agregarMetodoPago(usuarioId, datosTarjeta) {
    // Verificar que el usuario existe
    return UsuarioModel.findById(usuarioId)
      .then(usuario => {
        if (!usuario) {
          throw new ApiError('Usuario no encontrado', 404);
        }

        const ultimos4 = datosTarjeta.numeroTarjeta.slice(-4);
        return metodoPagoRepository.existeTarjeta(usuarioId, ultimos4)
          .then(existe => {
            if (existe) {
              throw new ApiError(`Ya existe una tarjeta con los últimos 4 dígitos ${ultimos4}`, 400);
            }

            // Crear método de pago encriptado
            return metodoPagoRepository.crear({
              ...datosTarjeta,
              usuarioId
            });
          })
          .then(metodoPago => {
            // Actualizar usuario con referencia al método de pago
            return UsuarioModel.findByIdAndUpdate(
              usuarioId,
              { $push: { metodosPago: metodoPago.id } }
            ).then(() => metodoPago);
          });
      });
  }

  /**
   * Obtiene todos los métodos de pago de un usuario
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Array>} - Lista de métodos de pago (solo info segura)
   */
  obtenerMetodosPago(usuarioId) {
    return metodoPagoRepository.findByUsuario(usuarioId);
  }

  /**
   * Obtiene un método de pago específico
   * @param {string} metodoPagoId - ID del método de pago
   * @param {string} usuarioId - ID del usuario (para verificar propiedad)
   * @returns {Promise<Object>} - Método de pago (solo info segura)
   */
  obtenerMetodoPago(metodoPagoId, usuarioId) {
    return metodoPagoRepository.findById(metodoPagoId, false)
      .then(metodoPago => {
        if (!metodoPago) {
          throw new ApiError('Método de pago no encontrado', 404);
        }

        return this.obtenerMetodosPago(usuarioId)
          .then(metodosPagoUsuario => {
            const perteneceAlUsuario = metodosPagoUsuario.some(mp => mp.id === metodoPagoId);

            if (!perteneceAlUsuario) {
              throw new ApiError('No tiene permiso para acceder a este método de pago', 403);
            }

            return metodoPago;
          });
      });
  }

  /**
   * Obtiene el método de pago predeterminado
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Object|null>} - Método de pago predeterminado o null
   */
  obtenerMetodoPredeterminado(usuarioId) {
    return metodoPagoRepository.findPredeterminadoByUsuario(usuarioId, false);
  }

  /**
   * Establece un método de pago como predeterminado
   * @param {string} metodoPagoId - ID del método de pago
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Object>} - Método de pago actualizado
   */
  establecerPredeterminado(metodoPagoId, usuarioId) {
    return metodoPagoRepository.establecerPredeterminado(metodoPagoId, usuarioId)
      .catch(error => {
        throw new ApiError(error.message, 404);
      });
  }

  /**
   * Elimina un método de pago
   * @param {string} metodoPagoId - ID del método de pago
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<boolean>} - true si se eliminó correctamente
   */
  eliminarMetodoPago(metodoPagoId, usuarioId) {
    return metodoPagoRepository.eliminar(metodoPagoId, usuarioId)
      .then(eliminado => {
        if (!eliminado) {
          throw new ApiError('Método de pago no encontrado o no pertenece al usuario', 404);
        }

        // Eliminar referencia del usuario
        return UsuarioModel.findByIdAndUpdate(
          usuarioId,
          { $pull: { metodosPago: metodoPagoId } }
        ).then(() => true);
      });
  }

  /**
   * Obtiene estadísticas de métodos de pago
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Object>} - Estadísticas
   */
  obtenerEstadisticas(usuarioId) {
    return metodoPagoRepository.obtenerEstadisticas(usuarioId);
  }

  /**
   * Limpia métodos de pago vencidos
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<number>} - Cantidad eliminada
   */
  limpiarVencidos(usuarioId) {
    return metodoPagoRepository.eliminarVencidos(usuarioId)
      .then(eliminados => {
        // Actualizar referencias en usuario
        return this.obtenerMetodosPago(usuarioId)
          .then(metodosPago => {
            return UsuarioModel.findByIdAndUpdate(
              usuarioId,
              { metodosPago: metodosPago.map(mp => mp.id) }
            ).then(() => eliminados);
          });
      });
  }

  /**
   * @param {string} metodoPagoId - ID del método de pago
   * @param {string} usuarioId - ID del usuario
   * @returns {Promise<Object>} - Datos desencriptados de la tarjeta
   */
  obtenerDatosParaPago(metodoPagoId, usuarioId) {
    // Verificar propiedad
    return metodoPagoRepository.findByUsuario(usuarioId)
      .then(metodosPagoUsuario => {
        const perteneceAlUsuario = metodosPagoUsuario.some(mp => mp.id === metodoPagoId);

        if (!perteneceAlUsuario) {
          throw new ApiError('No tiene permiso para usar este método de pago', 403);
        }

        // Obtener con datos sensibles
        return metodoPagoRepository.findById(metodoPagoId, true);
      })
      .then(metodoPago => {
        if (!metodoPago) {
          throw new ApiError('Método de pago no encontrado', 404);
        }

        if (metodoPago.estaVencida()) {
          throw new ApiError('La tarjeta está vencida', 400);
        }

        // Desencriptar datos necesarios para el pago
        return {
          numeroTarjeta: metodoPago.obtenerNumeroTarjeta(),
          titular: metodoPago.titular,
          vencimiento: metodoPago.obtenerVencimiento(),
          cvv: metodoPago.obtenerCVV(),
          tipo: metodoPago.tipo,
          marca: metodoPago.marca
        };
      });
  }
}

export default new MetodoPagoService();
