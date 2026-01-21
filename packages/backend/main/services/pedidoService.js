import Pedido from '../domain/Pedido.js';
import ItemPedido from '../domain/ItemPedido.js';
import EstadoPedido from '../domain/EstadoPedido.js';
import ApiError, { PedidoNotFound, BusinessError, ValidationError, ProductoNotFound, ForbiddenError} from '../errors/ApiError.js';

import notificacionService from './notificacionService.js';
import pedidosRepository from '../repository/pedidoRepository.js';
import productosRepository from '../repository/productoRepository.js';

import { PedidoCanceladoError, 
  PedidoNoCancelableError, 
  PedidoNoEnviableError, 
  PedidoTransicionInvalidaError } from '../errors/ApiError.js';

class PedidoService {
  constructor(pedidosRepository, productosRepository, notificacionesService) {
    this.pedidosRepository = pedidosRepository;
    this.productosRepository = productosRepository;
    this.notificacionesService = notificacionesService;
  }

  crearPedido(pedidoInput) {
    if (typeof pedidoInput.direccionEntrega === 'string') {
      throw new ValidationError('direccionEntrega debe ser un objeto con calle, altura, ciudad, provincia, pais, codigoPostal');
    }

    const camposRequeridos = ['calle', 'altura', 'ciudad', 'provincia', 'pais', 'codigoPostal'];
    const camposFaltantes = camposRequeridos.filter(campo => !pedidoInput.direccionEntrega[campo]);
    
    if (camposFaltantes.length > 0) {
      throw new ValidationError(`Faltan campos en direccionEntrega: ${camposFaltantes.join(', ')}`);
    }

    const itemsPromises = pedidoInput.items.map(i =>
      this.productosRepository.buscarProductoPorId(i.productoId)
    );

    return Promise.all(itemsPromises).then(productos => {
      const items = productos.map((producto, index) => {
        if (!producto) {
          throw new ProductoNotFound(`Producto con ID ${pedidoInput.items[index].productoId} no encontrado`);
        }

        if (!producto.estaDisponible(pedidoInput.items[index].cantidad)) {
          throw new ValidationError(`Stock insuficiente para el producto ${producto.titulo}`);
        }

        return {
          producto: producto,
          cantidad: pedidoInput.items[index].cantidad,
          precioUnitario: producto.precio
        };
      });

      const total = items.reduce((sum, item) => sum + (item.cantidad * item.precioUnitario), 0);
      const moneda = items[0].producto.moneda;

      const nuevoPedido = {
        comprador: pedidoInput.comprador,
        items: items,
        total: total,
        moneda: moneda,
        direccionEntrega: pedidoInput.direccionEntrega,
        estado: pedidoInput.estado || EstadoPedido.PENDIENTE,
        fechaCreacion: new Date(),
        historialEstados: [{
          fecha: new Date(),
          estado: pedidoInput.estado || EstadoPedido.PENDIENTE,
          usuario: pedidoInput.comprador,
          motivo: 'Pedido creado'
        }]
      };

      return this.pedidosRepository
        .agregarPedido(nuevoPedido)
        .then(pedidoGuardado => {
          const updatePromises = items.map(item => {
            item.producto.reducirStock(item.cantidad);
            return this.productosRepository.actualizar(item.producto);
          });

          return Promise.all(updatePromises).then(() => {
            return this.notificacionesService
              .generarYGuardarParaPedido(pedidoGuardado)
              .then(() => ({ data: pedidoGuardado, status: 201 }));
          });
        });
    });
  }

  obtenerPedido(id) {
      return this.pedidosRepository.buscarPedidoPorId(id).then((pedidoRes) => {
        if (!pedidoRes) {
          throw new PedidoNotFound();
        }
        return { data: pedidoRes, status: 200 };
      });
  }

  listarTodos(page, limit, filtros = {}, orden = '-createdAt') {
    const numeroPagina = Math.max(Number(page), 1);
    const elementosXPagina = Math.min(Math.max(Number(limit), 1), 100);

    let data = this.pedidosRepository.findByPage(numeroPagina, elementosXPagina, filtros, orden);
    let total = this.pedidosRepository.contarTodos(filtros);

    return Promise.all([data, total]).then(([dataRes, totalRes]) => {
      const totalPaginas = Math.ceil(totalRes / elementosXPagina);
      
      return { 
        data: {
          pagina: numeroPagina, 
          porPagina: elementosXPagina, 
          total: totalRes, 
          totalPaginas, 
          data: dataRes 
        }, 
        status: 200 
      };
    });
  }

  obtenerPedidoPorUsuario(usuarioId, pedidoId) {
    return this.pedidosRepository.buscarPedidoPorId(pedidoId).then((pedidoRes) => {
      if (!pedidoRes) {
        throw new PedidoNotFound();
      }
      
      if (pedidoRes.comprador._id.toString() !== usuarioId.toString()) {
        throw new BusinessError('No tienes permiso para ver este pedido');
      }
      
      return { data: pedidoRes, status: 200 };
    });
  }

  listarPorUsuario(usuarioId, page, limit, estado = null, orden = null) {
    const filtros = { usuarioId, estado };
    const numeroPagina = Math.max(Number(page), 1);
    const elementosXPagina = Math.min(Math.max(Number(limit), 1), 100);

    let data = this.pedidosRepository.findByPage(numeroPagina, elementosXPagina, filtros, orden);
    let total = this.pedidosRepository.contarTodos(filtros);

    return Promise.all([data, total]).then(([dataRes, totalRes]) => {
      const totalPaginas = Math.ceil(totalRes / elementosXPagina);
      
      return { 
        data: {
          pagina: numeroPagina, 
          porPagina: elementosXPagina, 
          total: totalRes, 
          totalPaginas, 
          data: dataRes 
        }, 
        status: 200 
      };
    });
  }

  listarPorVendedor(vendedorId) {
    if (!vendedorId) {
      return Promise.reject(new ValidationError('ID de Vendedor no proporcionado'));
    }
    
    return this.pedidosRepository.buscarPorVendedor(vendedorId)
      .then(pedidos => {
        return { data: pedidos, status: 200 };
      });
  }

  actualizarEstadoPedido(id, nuevoEstado, usuario, motivo) {
    return this.pedidosRepository.buscarPedidoPorId(id).then(pedidoRes => {
      if (!pedidoRes) throw new PedidoNotFound();
      
      if (pedidoRes.estado === EstadoPedido.CANCELADO)
        throw new PedidoCanceladoError();

      switch (nuevoEstado) {
        case EstadoPedido.CANCELADO:
          if ([EstadoPedido.ENVIADO, EstadoPedido.ENTREGADO, EstadoPedido.CANCELADO].includes(pedidoRes.estado))
            throw new PedidoNoCancelableError();
          pedidoRes.items.forEach(item =>
            item.producto.aumentarStock(item.cantidad)
          );
          break;

        case EstadoPedido.ENVIADO:
          if (![EstadoPedido.PENDIENTE,EstadoPedido.CONFIRMADO,EstadoPedido.EN_PREPARACION].includes(pedidoRes.estado))
            throw new PedidoNoEnviableError();
          break;

        case EstadoPedido.CONFIRMADO:
          if (pedidoRes.estado !== EstadoPedido.PENDIENTE)
            throw new PedidoTransicionInvalidaError();
          break;

        case EstadoPedido.EN_PREPARACION:
          if (pedidoRes.estado !== EstadoPedido.CONFIRMADO)
            throw new PedidoTransicionInvalidaError();
          break;

        case EstadoPedido.ENTREGADO:
          if (pedidoRes.estado !== EstadoPedido.ENVIADO)
            throw new PedidoTransicionInvalidaError();
          pedidoRes.venderProductos();
          break;

        default:
          throw new PedidoTransicionInvalidaError();
      }

      pedidoRes.actualizarEstado(nuevoEstado, usuario, motivo);
      let guardarProductos = Promise.resolve();
      if (nuevoEstado === EstadoPedido.ENTREGADO || nuevoEstado === EstadoPedido.CANCELADO) {
        const promesasProductos = pedidoRes.items.map(item => 
          this.productosRepository.actualizar(item.producto)
        );
        guardarProductos = Promise.all(promesasProductos);
      }

      return guardarProductos
        .then(() => this.pedidosRepository.actualizarPedido(pedidoRes))
        .then(actualizado =>
          this.notificacionesService
            .generarYGuardarParaPedido(actualizado)
            .then(() => ({ data: actualizado, status: 200 }))
        );
    });
 }
}

export default new PedidoService(pedidosRepository, productosRepository, notificacionService);
export { PedidoService };


