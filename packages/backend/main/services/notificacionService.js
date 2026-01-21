import Notificacion from '../domain/Notificacion.js';
import EstadoPedido from '../domain/EstadoPedido.js';
import notificacionesRepository from '../repository/notificacionRepository.js';
import { PedidoNotFound, ValidationError } from '../errors/ApiError.js';

export class NotificacionesService {
  constructor(repository) {
    this.repository = repository;
  }

 generarYGuardarParaPedido(pedido) {
    if (!pedido) throw new PedidoNotFound();
    if (!pedido.estado) throw new ValidationError('El pedido no tiene estado');
    if (!pedido.comprador) throw new ValidationError('El pedido no tiene comprador');
    if (!pedido.items?.length) throw new ValidationError('El pedido no contiene items válidos');

    const notificaciones = [];
    
    const numeroMostrado = pedido.numeroPedido || pedido.id || pedido._id; 

    switch (pedido.estado) {
      case EstadoPedido.PENDIENTE:
        pedido.items.forEach(item => {
          const vendedor = item.obtenerVendedor();
          if (!vendedor) throw new ValidationError('Item sin vendedor asignado');
          const msg = `Nuevo pedido de ${pedido.comprador.nombre}. Productos: ${pedido.items.map(i => i.producto.titulo).join(', ')}`;
          
          notificaciones.push(new Notificacion(vendedor._id, msg, new Date()));
        });

        // Notificación para el comprador
        const msgComprador = `¡Tu pedido #${numeroMostrado} ha sido recibido! Estamos procesando tu compra.`;
        notificaciones.push(new Notificacion(pedido.comprador._id, msgComprador, new Date()));
        break;
      case EstadoPedido.CONFIRMADO:
        notificaciones.push(new Notificacion(
          pedido.comprador._id, 
          `¡Buenas noticias! Tu pedido #${numeroMostrado} ha sido CONFIRMADO por el vendedor.`,
          new Date()
        ));
        break;

      case EstadoPedido.EN_PREPARACION:
        notificaciones.push(new Notificacion(
          pedido.comprador._id, 
          `Tu pedido #${numeroMostrado} ya está EN PREPARACIÓN.`,
          new Date()
        ));
        break;

      case EstadoPedido.ENVIADO:
        notificaciones.push(new Notificacion(
          pedido.comprador._id, 
          `Tu pedido #${numeroMostrado} ha sido ENVIADO.`,
          new Date()
        ));
        break;

      case EstadoPedido.ENTREGADO:
        notificaciones.push(new Notificacion(
          pedido.comprador._id, 
          `¡Tu pedido #${numeroMostrado} ha sido ENTREGADO! Gracias por tu compra.`,
          new Date()
        ));
        break;

      case EstadoPedido.CANCELADO:
        pedido.items.forEach(item => {
          const vendedor = item.obtenerVendedor();
          if (!vendedor) throw new ValidationError('Item sin vendedor asignado');
          const msg = `El pedido #${numeroMostrado} fue CANCELADO.`;
          
          notificaciones.push(new Notificacion(vendedor._id, msg, new Date()));
        });

        // Notificación para el comprador
        notificaciones.push(new Notificacion(
          pedido.comprador._id, 
          `Tu pedido #${numeroMostrado} ha sido CANCELADO.`,
          new Date()
        ));
        break;
        
      default:
        console.warn(`[NotificacionService] No se generó notificación para el estado ${pedido.estado}`);
    }

    if (notificaciones.length === 0) {
      return Promise.resolve({ data: [], status: 200 });
    }

    return Promise.all(notificaciones.map(n => this.repository.agregarNotificacion(n)))
      .then(guardadas => ({ data: guardadas, status: 200 }));
  }

  eliminar(id) {
    return this.repository.eliminar(id).then(eliminado => {
      if (!eliminado) throw new ValidationError(`Notificación con id ${id} no encontrada`);
      return { data: eliminado, status: 200 };
    });
  }

  listarTodasPorUsuario(usuarioId, page, limit) {
    if (!usuarioId) throw new ValidationError('Debe especificarse usuarioId');

    const pagina = Math.max(Number(page), 1);
    const porPagina = Math.min(Math.max(Number(limit), 1), 100);

    return Promise.all([
      this.repository.findAllByUsuario(usuarioId, pagina, porPagina),
      this.repository.contarTodasPorUsuario(usuarioId)
    ]).then(([data, total]) => {
      const totalPaginas = Math.ceil(total / porPagina);
      return { pagina, porPagina, total, totalPaginas, data };
    });
  }

  listarNoLeidasPorUsuario(usuarioId, page, limit) {
    if (!usuarioId) throw new ValidationError('Debe especificarse usuarioId');

    const pagina = Math.max(Number(page), 1);
    const porPagina = Math.min(Math.max(Number(limit), 1), 100);

    return Promise.all([
      this.repository.findByPage(usuarioId, pagina, porPagina, false),
      this.repository.contarPorUsuario(usuarioId, false)
    ]).then(([data, total]) => {
      const totalPaginas = Math.ceil(total / porPagina);
      return { pagina, porPagina, total, totalPaginas, data };
    });
  }

  listarLeidasPorUsuario(usuarioId, page, limit) {
    if (!usuarioId) throw new ValidationError('Debe especificarse usuarioId');

    const pagina = Math.max(Number(page), 1);
    const porPagina = Math.min(Math.max(Number(limit), 1), 100);

    return Promise.all([
      this.repository.findByPage(usuarioId, pagina, porPagina, true),
      this.repository.contarPorUsuario(usuarioId, true)
    ]).then(([data, total]) => {
      const totalPaginas = Math.ceil(total / porPagina);
      return { pagina, porPagina, total, totalPaginas, data };
    });
  }

  obtenerPorUsuario(usuarioId, notificacionId) {
    if (!usuarioId) throw new ValidationError('Debe especificarse usuarioId');
    if (!notificacionId) throw new ValidationError('Debe especificarse notificacionId');

    return this.repository.buscarPorId(notificacionId).then(notificacion => {
      if (!notificacion) throw new ValidationError(`Notificación con id ${notificacionId} no encontrada`);
      
      if (notificacion.usuarioDestino._id.toString() !== usuarioId.toString()) {
        throw new ValidationError('No tienes permiso para ver esta notificación');
      }
      
      return { data: notificacion, status: 200 };
    });
  }

  listarPorUsuario(usuarioId, page, limit, leidas = false) {
    if (!usuarioId) throw new ValidationError('Debe especificarse usuarioId');

    const pagina = Math.max(Number(page), 1);
    const porPagina = Math.min(Math.max(Number(limit), 1), 100);

    return Promise.all([
      this.repository.findByPage(usuarioId, pagina, porPagina, leidas),
      this.repository.contarPorUsuario(usuarioId, leidas)
    ]).then(([data, total]) => {
      const totalPaginas = Math.ceil(total / porPagina);
      return { pagina, porPagina, total, totalPaginas, data };
    });
  }

  marcarComoLeida(id) {
    if (!id) throw new ValidationError('Debe especificarse el ID de la notificación');
    return this.repository.marcarComoLeida(id).then(marcada => {
      if (!marcada) throw new ValidationError(`No se encontró notificación con id ${id}`);
      return marcada;
    });
  }
}

export default new NotificacionesService(notificacionesRepository);
