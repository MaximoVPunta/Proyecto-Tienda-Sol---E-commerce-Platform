import {ProductoModel} from '../schemas/productoSchema.js';
import mongoose from 'mongoose';

export class ProductosRepository {
  constructor() {
    this.model = ProductoModel;
  }

  crearProducto(producto) {
    const nuevoProducto = new this.model(producto);
    return nuevoProducto.save();
  }

  buscarProductoPorId(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findById(id).populate('vendedor').exec(); 
  }

  buscarProductoPorTitulo(titulo) {
    return this.model
      .findOne({ titulo })
      .collation({ locale: "es", strength: 2 })
      .exec();
  }

  eliminar(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Promise.resolve(null);
    }
    return this.model.findByIdAndUpdate(
      id, 
      { activo: false }, 
      { new: true }
    ).populate('vendedor').exec();
  }

  listarProductosPorVendedor(vendedorId) {
    console.log('🔍 [Repository] Buscando productos del vendedor:', vendedorId);
    
    if (!mongoose.Types.ObjectId.isValid(vendedorId)) {
      console.warn('⚠️ [Repository] ID de vendedor inválido:', vendedorId);
      return Promise.resolve([]);
    }
    return this.model.find({ vendedor: vendedorId })
      .populate('vendedor')
      .exec()
      .then(productos => {
        console.log(`✅ [Repository] Encontrados ${productos.length} productos del vendedor ${vendedorId}`);
        console.log('📦 [Repository] Productos:', productos.map(p => ({ 
          id: p._id, 
          titulo: p.titulo, 
          activo: p.activo,
          stock: p.stock 
        })));
        return productos;
      })
      .catch(err => {
        console.error('❌ [Repository] Error al buscar productos:', err);
        throw err;
      });
  }

  construirFiltro(filtros = {}) {
    const { termino, titulo, descripcion, categoria, minPrecio, maxPrecio, soloConStock } = filtros;
    const query = { activo: true };

    if (termino) {
      query.$or = [
        { titulo: { $regex: termino, $options: 'i' } },
        { descripcion: { $regex: termino, $options: 'i' } },
        { categorias: { $regex: termino, $options: 'i' } }
      ];
    }
    if (titulo) {
      query.titulo = { $regex: titulo, $options: 'i' };
    }

    if (descripcion) {
      query.descripcion = { $regex: descripcion, $options: 'i' };
    }

    if (categoria) {
      query.categorias = { $regex: categoria, $options: 'i' };
    }

    if (minPrecio || maxPrecio) {
      query.precio = {};
      if (minPrecio) {
        query.precio.$gte = parseFloat(minPrecio);
      }
      if (maxPrecio) {
        query.precio.$lte = parseFloat(maxPrecio);
      }
    }

    if (soloConStock === true || soloConStock === 'true') {
      query.stock = { $gt: 0 };
    }

    return query;
  }

  buscarTodos(filtros = {}) {
    const query = this.construirFiltro(filtros);
    return this.model.find(query).populate('vendedor').exec();
  }

  findByPage(page, limit, filtros = {}, ordenPrimario = null, ordenSecundario = null) {
    const offset = (page - 1) * limit;
    const query = this.construirFiltro(filtros);
    const sort = {};

    // Orden primario
    if (ordenPrimario === "precio-asc") {
      sort.precio = 1;
    } else if (ordenPrimario === "precio-desc") {
      sort.precio = -1;
    } else if (ordenPrimario === "mas-vendido") {
      sort.cantidadVendida = -1;
    } else if (ordenPrimario === "nombre-asc") {
      sort.titulo = 1;
    } else if (ordenPrimario === "nombre-desc") {
      sort.titulo = -1;
    } else if (ordenPrimario === "stock-desc") {
      sort.stock = -1;
    }

    if (ordenSecundario) {
      if (ordenSecundario === "nombre-asc" && sort.titulo === undefined) {
        sort.titulo = 1;
      } else if (ordenSecundario === "nombre-desc" && sort.titulo === undefined) {
        sort.titulo = -1;
      } else if (ordenSecundario === "precio-asc" && sort.precio === undefined) {
        sort.precio = 1;
      } else if (ordenSecundario === "precio-desc" && sort.precio === undefined) {
        sort.precio = -1;
      }
    }

    // Orden por defecto si no se especificó ninguno
    if (Object.keys(sort).length === 0) {
      sort.createdAt = -1; 
    }

    console.log('🔍 [Repository] Sort aplicado:', sort);

    return this.model.find(query)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .populate('vendedor', 'nombre email tipo') 
      .exec();
  }

  contarTodos(filtros = {}) {
    const query = this.construirFiltro(filtros);
    return this.model.countDocuments(query).exec();
  }

  actualizar(producto) {
    // Extraer solo los campos de actualización, excluyendo _id
    const actualizacion = {
      titulo: producto.titulo,
      descripcion: producto.descripcion,
      categorias: producto.categorias,
      precio: producto.precio,
      moneda: producto.moneda,
      stock: producto.stock,
      fotos: producto.fotos,
      activo: producto.activo,
      cantidadVendida: producto.cantidadVendida || 0
    };

    return this.model.findByIdAndUpdate(
      producto._id,
      actualizacion,
      { new: true }
    ).populate('vendedor').exec();
  }
}

export default new ProductosRepository();