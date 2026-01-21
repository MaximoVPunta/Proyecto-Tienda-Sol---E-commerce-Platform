import metodoPagoService from '../services/metodoPagoService.js';
import ApiError from '../errors/ApiError.js';

/**
 * Controlador para gestionar métodos de pago
 */
class MetodoPagoController {
  /**
   * POST /api/metodos-pago
   * Agrega un nuevo método de pago
   */
  agregar(req, res, next) {
    const usuarioId = req.usuario.id; // Del middleware de autenticación
    const { tipo, marca, numeroTarjeta, titular, vencimiento, cvv, predeterminado } = req.body;

    console.log('📝 [MetodoPagoController] Datos recibidos:', {
      tipo,
      marca,
      numeroTarjeta: numeroTarjeta ? '****' + numeroTarjeta.slice(-4) : 'undefined',
      titular,
      vencimiento,
      cvv: cvv ? '***' : 'undefined',
      predeterminado
    });

    // Validaciones básicas
    if (!tipo || !marca || !numeroTarjeta || !titular || !vencimiento || !cvv) {
      console.error('❌ [MetodoPagoController] Faltan campos obligatorios');
      return next(new ApiError('Todos los campos son obligatorios', 400));
    }


    const numeroLimpio = numeroTarjeta.replace(/\s/g, '');
    if (!/^\d{13,19}$/.test(numeroLimpio)) {
      console.error('❌ [MetodoPagoController] Número de tarjeta inválido:', numeroLimpio.length, 'dígitos');
      return next(new ApiError('Número de tarjeta inválido', 400));
    }

    // Validar formato de vencimiento (MM/YY)
    if (!/^\d{2}\/\d{2}$/.test(vencimiento)) {
      console.error('❌ [MetodoPagoController] Formato de vencimiento inválido:', vencimiento);
      return next(new ApiError('Formato de vencimiento inválido (debe ser MM/YY)', 400));
    }

    // Validar CVV (3-4 dígitos)
    if (!/^\d{3,4}$/.test(cvv)) {
      console.error('❌ [MetodoPagoController] CVV inválido:', cvv);
      return next(new ApiError('CVV inválido', 400));
    }

    console.log('✅ [MetodoPagoController] Validaciones pasadas, guardando...');

    metodoPagoService.agregarMetodoPago(usuarioId, {
      tipo,
      marca,
      numeroTarjeta: numeroLimpio,
      titular,
      vencimiento,
      cvv,
      predeterminado: predeterminado || false
    })
      .then(metodoPago => {
        res.status(201).json({
          success: true,
          mensaje: 'Método de pago agregado correctamente',
          data: metodoPago
        });
      })
      .catch(error => next(error));
  }

  /**
   * GET /api/metodos-pago
   * Obtiene todos los métodos de pago del usuario
   */
  listar(req, res, next) {
    const usuarioId = req.usuario.id;

    metodoPagoService.obtenerMetodosPago(usuarioId)
      .then(metodosPago => {
        res.status(200).json({
          success: true,
          data: metodosPago,
          total: metodosPago.length
        });
      })
      .catch(error => next(error));
  }

  /**
   * GET /api/metodos-pago/predeterminado
   * Obtiene el método de pago predeterminado
   */
  obtenerPredeterminado(req, res, next) {
    const usuarioId = req.usuario.id;

    metodoPagoService.obtenerMetodoPredeterminado(usuarioId)
      .then(metodoPago => {
        if (!metodoPago) {
          return res.status(404).json({
            success: false,
            mensaje: 'No hay método de pago predeterminado'
          });
        }

        res.status(200).json({
          success: true,
          data: metodoPago
        });
      })
      .catch(error => next(error));
  }

  /**
   * GET /api/metodos-pago/:id
   * Obtiene un método de pago específico
   */
  obtenerPorId(req, res, next) {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    metodoPagoService.obtenerMetodoPago(id, usuarioId)
      .then(metodoPago => {
        res.status(200).json({
          success: true,
          data: metodoPago
        });
      })
      .catch(error => next(error));
  }

  /**
   * PUT /api/metodos-pago/:id/predeterminado
   * Establece un método de pago como predeterminado
   */
  establecerPredeterminado(req, res, next) {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    metodoPagoService.establecerPredeterminado(id, usuarioId)
      .then(metodoPago => {
        res.status(200).json({
          success: true,
          mensaje: 'Método de pago establecido como predeterminado',
          data: metodoPago
        });
      })
      .catch(error => next(error));
  }

  /**
   * DELETE /api/metodos-pago/:id
   * Elimina un método de pago
   */
  eliminar(req, res, next) {
    const usuarioId = req.usuario.id;
    const { id } = req.params;

    metodoPagoService.eliminarMetodoPago(id, usuarioId)
      .then(() => {
        res.status(200).json({
          success: true,
          mensaje: 'Método de pago eliminado correctamente'
        });
      })
      .catch(error => next(error));
  }

  /**
   * Obtiene estadísticas de métodos de pago
   */
  obtenerEstadisticas(req, res, next) {
    const usuarioId = req.usuario.id;

    metodoPagoService.obtenerEstadisticas(usuarioId)
      .then(estadisticas => {
        res.status(200).json({
          success: true,
          data: estadisticas
        });
      })
      .catch(error => next(error));
  }

  /**
   * DELETE /api/metodos-pago/limpiar-vencidos
   * Elimina tarjetas vencidas
   */
  limpiarVencidos(req, res, next) {
    const usuarioId = req.usuario.id;

    metodoPagoService.limpiarVencidos(usuarioId)
      .then(eliminados => {
        res.status(200).json({
          success: true,
          mensaje: `${eliminados} método(s) de pago vencido(s) eliminado(s)`,
          eliminados
        });
      })
      .catch(error => next(error));
  }
}

export default new MetodoPagoController();
