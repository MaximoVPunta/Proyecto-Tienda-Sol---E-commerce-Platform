import ApiError, { ProductoNotFound, ValidationError } from '../errors/ApiError.js';
import Producto from '../domain/Producto.js';
import productosRepository from '../repository/productoRepository.js';
import categoriaService from './categoriaService.js';

class ProductoService {
  constructor(productosRepository) {
    this.productosRepository = productosRepository;
  }

  crearProducto(productoInput) {
    if (!productoInput.vendedor || !productoInput.titulo || !productoInput.precio || !productoInput.moneda)
      throw new ValidationError('Datos de producto incompletos');

    // Si hay categorías, crearlas/verificarlas antes de crear el producto
    const categorias = productoInput.categorias || [];
    
    return categoriaService.crearMultiples(categorias)
      .then(categoriasCreadas => {
        // Usar los nombres normalizados de las categorías creadas
        const nombresCategoriasNormalizados = categoriasCreadas.map(c => c.nombre);
        
        const producto = new Producto(
          productoInput.vendedor,
          productoInput.titulo,
          productoInput.descripcion,
          nombresCategoriasNormalizados,
          productoInput.precio,
          productoInput.moneda,
          productoInput.stock,
          productoInput.fotos || [],
          true
        );

        return this.productosRepository.crearProducto(producto);
      });
  }

  obtenerProducto(id) {
    return this.productosRepository.buscarProductoPorId(id).then(producto => {
      if (!producto) throw new ProductoNotFound();
      return producto;
    });
  }

  listarPaginados(page, limit, filtros = {}, ordenPrimario = null, ordenSecundario = null) {
    const numeroPagina = Math.max(Number(page), 1);
    const elementosXPagina = Math.min(Math.max(Number(limit), 1), 100);

    return Promise.all([
      this.productosRepository.findByPage(numeroPagina, elementosXPagina, filtros, ordenPrimario, ordenSecundario),
      this.productosRepository.contarTodos(filtros)
    ]).then(([data, total]) => {
      const totalPaginas = Math.ceil(total / elementosXPagina);
      return { pagina: numeroPagina, porPagina: elementosXPagina, total, totalPaginas, data };
    });
  }

  listarPorVendedor(vendedorId) {
    console.log('🔍 [Service] Listando productos del vendedor:', vendedorId);
    return this.productosRepository.listarProductosPorVendedor(vendedorId)
      .then(productos => {
        console.log(`✅ [Service] Retornando ${productos.length} productos`);
        return productos;
      });
  }

  actualizarProducto(id, datosActualizados) {
    return this.productosRepository.buscarProductoPorId(id)
      .then(producto => {
        if (!producto) throw new ProductoNotFound();
        
        // Si se actualizan categorías, crearlas/verificarlas
        if (datosActualizados.categorias !== undefined) {
          return categoriaService.crearMultiples(datosActualizados.categorias)
            .then(categoriasCreadas => {
              const nombresCategoriasNormalizados = categoriasCreadas.map(c => c.nombre);
              
              // Actualizar campos
              if (datosActualizados.titulo !== undefined) producto.titulo = datosActualizados.titulo;
              if (datosActualizados.descripcion !== undefined) producto.descripcion = datosActualizados.descripcion;
              if (datosActualizados.precio !== undefined) producto.precio = datosActualizados.precio;
              if (datosActualizados.moneda !== undefined) producto.moneda = datosActualizados.moneda;
              if (datosActualizados.stock !== undefined) producto.stock = datosActualizados.stock;
              producto.categorias = nombresCategoriasNormalizados;
              if (datosActualizados.fotos !== undefined) producto.fotos = datosActualizados.fotos;
              if (datosActualizados.activo !== undefined) producto.activo = datosActualizados.activo;

              return this.productosRepository.actualizar(producto);
            });
        } else {
          // Actualizar solo los campos permitidos (sin categorías)
          if (datosActualizados.titulo !== undefined) producto.titulo = datosActualizados.titulo;
          if (datosActualizados.descripcion !== undefined) producto.descripcion = datosActualizados.descripcion;
          if (datosActualizados.precio !== undefined) producto.precio = datosActualizados.precio;
          if (datosActualizados.moneda !== undefined) producto.moneda = datosActualizados.moneda;
          if (datosActualizados.stock !== undefined) producto.stock = datosActualizados.stock;
          if (datosActualizados.fotos !== undefined) producto.fotos = datosActualizados.fotos;
          if (datosActualizados.activo !== undefined) producto.activo = datosActualizados.activo;

          return this.productosRepository.actualizar(producto);
        }
      });
  }

  eliminar(id) {
    return this.productosRepository.eliminar(id).then(eliminado => {
      if (!eliminado) throw new ProductoNotFound();
      return eliminado;
    });
  }
}

export default new ProductoService(productosRepository);
export { ProductoService };
