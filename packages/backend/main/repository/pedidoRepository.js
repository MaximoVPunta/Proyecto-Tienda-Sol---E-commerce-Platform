import {PedidoModel} from '../schemas/pedidoSchema.js';
import {ItemPedidoModel} from '../schemas/itemPedidoSchema.js';
import {DireccionEntregaModel} from '../schemas/direccionEntregaSchema.js';
import mongoose from 'mongoose';

export class PedidosRepository {
  constructor() {
    this.model = PedidoModel;
  }

  agregarPedido(pedido) {
    const direccion = new DireccionEntregaModel(pedido.direccionEntrega);
    
    return direccion.save().then(direccionGuardada => {
      const itemsPromises = pedido.items.map(item => {
        const itemPedido = new ItemPedidoModel({
          producto: item.producto._id || item.producto,
          cantidad: item.cantidad,
          precioUnitario: item.precioUnitario
        });
        return itemPedido.save();
      });

      return Promise.all(itemsPromises).then(itemsGuardados => {
        const nuevoPedido = new this.model({
          comprador: pedido.comprador,
          items: itemsGuardados.map(item => item._id),
          total: pedido.total,
          moneda: pedido.moneda,
          direccionEntrega: direccionGuardada._id,
          estado: pedido.estado,
          fechaCreacion: pedido.fechaCreacion || new Date(),
          historialEstados: pedido.historialEstados || []
        });

        return nuevoPedido.save().then(pedidoGuardado => {
          return this.buscarPedidoPorId(pedidoGuardado._id);
        });
      });
    });
  }

  buscarPedidoPorId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findById(id)
      .populate('comprador')
      .populate({
        path: 'items',
        populate: {
          path: 'producto',
          populate: { path: 'vendedor' }
        }
      })
      .populate('direccionEntrega')
      .populate('historialEstados.usuario')
      .exec();
  }

  actualizarPedido(pedido) {
    let updatePromise = Promise.resolve();

    if (pedido.items) {
      const itemsPromises = pedido.items.map(item => {
        if (item._id && item.producto) {
          return ItemPedidoModel.findByIdAndUpdate(item._id, {
            cantidad: item.cantidad,
            precioUnitario: item.precioUnitario
          }).exec();
        }
        return Promise.resolve();
      });
      updatePromise = Promise.all(itemsPromises);
    }

    return updatePromise.then(() => {
      return this.model.findByIdAndUpdate(
        pedido._id,
        {
          estado: pedido.estado,
          total: pedido.total,
          historialEstados: pedido.historialEstados
        },
        { new: true }
      ).exec();
    }).then(actualizado => {
      return this.buscarPedidoPorId(actualizado._id);
    });
  }

  eliminar(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    
    return this.buscarPedidoPorId(id).then(pedido => {
      if (!pedido) return null;

      return ItemPedidoModel.deleteMany({ _id: { $in: pedido.items.map(i => i._id) } }).exec()
        .then(() => {
          if (pedido.direccionEntrega) {
            return DireccionEntregaModel.findByIdAndDelete(pedido.direccionEntrega._id).exec();
          }
          return Promise.resolve();
        })
        .then(() => {
          return this.model.findByIdAndDelete(id).exec();
        });
    });
  }

  construirFiltro(filtros = {}) {
    const { usuarioId, estado, desde, hasta } = filtros;
    const query = {};
    
    if (usuarioId) {
      if (mongoose.Types.ObjectId.isValid(usuarioId)) {
        query.comprador = usuarioId;
      }
    }
    
    if (estado) query.estado = estado;
    if (desde) query.fechaCreacion = { ...query.fechaCreacion, $gte: new Date(desde) };
    if (hasta) query.fechaCreacion = { ...query.fechaCreacion, $lte: new Date(hasta) };
    return query;
  }

  buscarTodos(filtros = {}) {
    const query = this.construirFiltro(filtros);
    return this.model.find(query)
      .populate('comprador')
      .populate({
        path: 'items',
        populate: {
          path: 'producto',
          populate: { path: 'vendedor' }
        }
      })
      .populate('direccionEntrega')
      .populate('historialEstados.usuario')
      .exec();
  }

  findByPage(page, limit, filtros = {}, orden = null) {
    const offset = (page - 1) * limit;
    const query = this.construirFiltro(filtros);
    const sort = {};

    if (orden === 'fecha-desc') sort.fechaCreacion = -1;
    else if (orden === 'fecha-asc') sort.fechaCreacion = 1;
    else if (orden === 'total-desc') sort.total = -1;
    else if (orden === 'total-asc') sort.total = 1;
    else sort.fechaCreacion = -1; // Por defecto más recientes

    return this.model.find(query)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .populate('comprador')
      .populate({
        path: 'items',
        populate: {
          path: 'producto',
          populate: { path: 'vendedor' }
        }
      })
      .populate('direccionEntrega')
      .populate('historialEstados.usuario')
      .exec();
  }

  buscarPorVendedor(vendedorId) {
    if (!mongoose.Types.ObjectId.isValid(vendedorId)) {
      return Promise.resolve([]);
    }
    
    return this.model.find({}) // Idealmente filtra por estados activos
      .sort({ createdAt: -1 })
      .populate('comprador', 'nombre email')
      .populate({
        path: 'items', 
        populate: {
          path: 'producto', 
          select: 'titulo vendedor' // Solo traemos el título y el ID del vendedor
        }
      })
      .populate('direccionEntrega')
      .exec()
      .then(pedidos => {
        
        const pedidosVendedor = pedidos.filter(pedido =>
          pedido.items.some(item => 
            item.producto && item.producto.vendedor &&
            item.producto.vendedor.toString() === vendedorId.toString()
          )
        );
        
        return pedidosVendedor;
      });
  }

  contarTodos(filtros = {}) {
    const query = this.construirFiltro(filtros);
    return this.model.countDocuments(query).exec();
  }
}

export default new PedidosRepository();
