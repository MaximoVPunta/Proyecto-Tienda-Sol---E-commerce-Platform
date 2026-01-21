import request from 'supertest';
import express from 'express';
import { ProductoNotFound, ValidationError } from '../../main/errors/ApiError.js';
import errorHandler from '../../main/middelware/errorHandler.js';
import productoService from '../../main/services/productoService.js';

jest.setTimeout(30000);

// Mock del servicio de productos
jest.mock('../../main/services/productoService.js');

/**
 * Tests de Integración: ProductoController
 * 
 * Estos tests verifican que el controlador maneja correctamente las peticiones HTTP
 * y se integra adecuadamente con el servicio (con el servicio mockeado)
 * Se utiliza promesas con .then() y .catch() en lugar de async/await
 */
describe("Integración: ProductoController", () => {
  let app;

  beforeEach(() => {
    // Limpiar todos los mocks
    jest.clearAllMocks();

    // Crear una app Express para testing
    app = express();
    app.use(express.json());

    // Importar el controller después de mockear el servicio
    const productoController = require('../../main/controllers/productoController.js').default;

    // Definir rutas
    app.post('/productos', (req, res, next) => productoController.crearProducto(req, res, next));
    app.get('/productos/:id', (req, res, next) => productoController.obtenerProducto(req, res, next));
    app.get('/productos', (req, res, next) => productoController.listarPaginados(req, res, next));
    app.get('/productos/vendedor/:vendedorId', (req, res, next) => productoController.listarPorVendedor(req, res, next));
    app.put('/productos/:id', (req, res, next) => productoController.actualizarProducto(req, res, next));
    app.delete('/productos/:id', (req, res, next) => productoController.eliminarProducto(req, res, next));

    app.use(errorHandler);
  });

  // ========================================
  // TESTS DE CREACIÓN DE PRODUCTO
  // ========================================

  it("debe crear un producto correctamente y retornar 201", (done) => {
    const nuevoProducto = {
      vendedor: '507f1f77bcf86cd799439011',
      titulo: 'Laptop HP',
      descripcion: 'Laptop nueva con 16GB RAM',
      categorias: ['Electrónica'],
      precio: 1500,
      moneda: 'USD',
      stock: 10,
      fotos: ['https://example.com/foto1.jpg'],
      metodosPagoAceptados: ['Crédito', 'Débito']
    };

    const productoCreado = {
      _id: '507f1f77bcf86cd799439012',
      ...nuevoProducto,
      activo: true,
      cantidadVendida: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    productoService.crearProducto.mockReturnValue(
      Promise.resolve(productoCreado)
    );

    request(app)
      .post('/productos')
      .send(nuevoProducto)
      .expect(201)
      .then(response => {
        expect(response.body).toHaveProperty('_id');
        expect(response.body.titulo).toBe('Laptop HP');
        expect(response.body.precio).toBe(1500);
        expect(response.body.stock).toBe(10);
        expect(productoService.crearProducto).toHaveBeenCalledTimes(1);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si faltan campos obligatorios al crear", (done) => {
    const productoIncompleto = {
      vendedor: '507f1f77bcf86cd799439011',
      titulo: 'Producto sin precio'
      // Falta precio, moneda, stock
    };

    productoService.crearProducto.mockReturnValue(
      Promise.reject(new ValidationError('Datos de producto incompletos'))
    );

    request(app)
      .post('/productos')
      .send(productoIncompleto)
      .expect(400)
      .then(response => {
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Datos de producto incompletos');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el precio es negativo", (done) => {
    const productoInvalido = {
      vendedor: '507f1f77bcf86cd799439011',
      titulo: 'Producto con precio negativo',
      descripcion: 'Descripción',
      precio: -100,
      moneda: 'USD',
      stock: 5
    };

    productoService.crearProducto.mockReturnValue(
      Promise.reject(new ValidationError('El precio no puede ser negativo'))
    );

    request(app)
      .post('/productos')
      .send(productoInvalido)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('precio');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el stock es negativo", (done) => {
    const productoInvalido = {
      vendedor: '507f1f77bcf86cd799439011',
      titulo: 'Producto con stock negativo',
      descripcion: 'Descripción',
      precio: 100,
      moneda: 'USD',
      stock: -5
    };

    productoService.crearProducto.mockReturnValue(
      Promise.reject(new ValidationError('El stock no puede ser negativo'))
    );

    request(app)
      .post('/productos')
      .send(productoInvalido)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('stock');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE OBTENER PRODUCTO POR ID
  // ========================================

  it("debe retornar un producto existente por ID con status 200", (done) => {
    const productoId = '507f1f77bcf86cd799439012';
    const productoMock = {
      _id: productoId,
      vendedor: {
        _id: '507f1f77bcf86cd799439011',
        nombre: 'Juan Vendedor',
        email: 'juan@example.com'
      },
      titulo: 'Laptop HP',
      descripcion: 'Laptop nueva',
      precio: 1500,
      moneda: 'USD',
      stock: 10,
      activo: true
    };

    productoService.obtenerProducto.mockReturnValue(
      Promise.resolve(productoMock)
    );

    request(app)
      .get(`/productos/${productoId}`)
      .expect(200)
      .then(response => {
        expect(response.body._id).toBe(productoId);
        expect(response.body.titulo).toBe('Laptop HP');
        expect(response.body.vendedor.nombre).toBe('Juan Vendedor');
        expect(productoService.obtenerProducto).toHaveBeenCalledWith(productoId);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 si el producto no existe", (done) => {
    const productoId = '507f1f77bcf86cd799439099';

    productoService.obtenerProducto.mockReturnValue(
      Promise.reject(new ProductoNotFound('Producto no encontrado'))
    );

    request(app)
      .get(`/productos/${productoId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Producto no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID del producto es inválido", (done) => {
    const idInvalido = 'id-invalido-123';

    request(app)
      .get(`/productos/${idInvalido}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID inválido');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE LISTAR PRODUCTOS PAGINADOS
  // ========================================

  it("debe listar productos paginados con filtros y retornar 200", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 25,
      totalPaginas: 3,
      data: [
        {
          _id: '507f1f77bcf86cd799439012',
          titulo: 'Laptop HP',
          precio: 1500,
          moneda: 'USD',
          stock: 10,
          activo: true
        },
        {
          _id: '507f1f77bcf86cd799439013',
          titulo: 'Mouse Logitech',
          precio: 25,
          moneda: 'USD',
          stock: 50,
          activo: true
        }
      ]
    };

    productoService.listarPaginados.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/productos')
      .query({ page: 1, limit: 10, categoria: 'Electrónica' })
      .expect(200)
      .then(response => {
        expect(response.body.pagina).toBe(1);
        expect(response.body.total).toBe(25);
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data[0].titulo).toBe('Laptop HP');
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar productos con filtro de precio mínimo y máximo", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 5,
      totalPaginas: 1,
      data: [
        {
          _id: '507f1f77bcf86cd799439013',
          titulo: 'Mouse Logitech',
          precio: 25,
          moneda: 'USD'
        }
      ]
    };

    productoService.listarPaginados.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/productos')
      .query({ minPrecio: 20, maxPrecio: 50 })
      .expect(200)
      .then(response => {
        expect(response.body.data[0].precio).toBeGreaterThanOrEqual(20);
        expect(response.body.data[0].precio).toBeLessThanOrEqual(50);
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar productos con filtro de búsqueda por título", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 3,
      totalPaginas: 1,
      data: [
        {
          _id: '507f1f77bcf86cd799439012',
          titulo: 'Laptop HP',
          precio: 1500
        },
        {
          _id: '507f1f77bcf86cd799439014',
          titulo: 'Laptop Dell',
          precio: 1600
        }
      ]
    };

    productoService.listarPaginados.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/productos')
      .query({ titulo: 'Laptop' })
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data[0].titulo).toContain('Laptop');
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar solo productos con stock disponible", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 8,
      totalPaginas: 1,
      data: [
        {
          _id: '507f1f77bcf86cd799439012',
          titulo: 'Laptop HP',
          stock: 10
        }
      ]
    };

    productoService.listarPaginados.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/productos')
      .query({ soloConStock: true })
      .expect(200)
      .then(response => {
        response.body.data.forEach(producto => {
          expect(producto.stock).toBeGreaterThan(0);
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar lista vacía si no hay productos que coincidan", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 0,
      totalPaginas: 0,
      data: []
    };

    productoService.listarPaginados.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/productos')
      .query({ titulo: 'ProductoQueNoExiste123' })
      .expect(204)
      .then(response => {
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE LISTAR PRODUCTOS POR VENDEDOR
  // ========================================

  it("debe listar productos de un vendedor específico", (done) => {
    const vendedorId = '507f1f77bcf86cd799439011';
    const productosMock = [
      {
        _id: '507f1f77bcf86cd799439012',
        vendedor: vendedorId,
        titulo: 'Laptop HP',
        precio: 1500,
        stock: 10
      },
      {
        _id: '507f1f77bcf86cd799439013',
        vendedor: vendedorId,
        titulo: 'Mouse Logitech',
        precio: 25,
        stock: 50
      }
    ];

    productoService.listarPorVendedor.mockReturnValue(
      Promise.resolve(productosMock)
    );

    request(app)
      .get(`/productos/vendedor/${vendedorId}`)
      .expect(200)
      .then(response => {
        expect(response.body).toHaveLength(2);
        expect(response.body[0].titulo).toBe('Laptop HP');
        expect(response.body[1].titulo).toBe('Mouse Logitech');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar lista vacía si el vendedor no tiene productos", (done) => {
    const vendedorId = '507f1f77bcf86cd799439011';

    productoService.listarPorVendedor.mockReturnValue(
      Promise.resolve([])
    );

    request(app)
      .get(`/productos/vendedor/${vendedorId}`)
      .expect(200)
      .then(response => {
        expect(response.body).toHaveLength(0);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID del vendedor es inválido", (done) => {
    const vendedorIdInvalido = 'id-invalido';

    request(app)
      .get(`/productos/vendedor/${vendedorIdInvalido}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID de vendedor inválido');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE ACTUALIZAR PRODUCTO
  // ========================================

  it("debe actualizar un producto correctamente y retornar 200", (done) => {
    const productoId = '507f1f77bcf86cd799439012';
    const datosActualizados = {
      titulo: 'Laptop HP Actualizada',
      precio: 1400,
      stock: 15
    };

    const productoActualizado = {
      _id: productoId,
      ...datosActualizados,
      descripcion: 'Laptop nueva',
      moneda: 'USD',
      activo: true
    };

    productoService.actualizarProducto.mockReturnValue(
      Promise.resolve(productoActualizado)
    );

    request(app)
      .put(`/productos/${productoId}`)
      .send(datosActualizados)
      .expect(200)
      .then(response => {
        expect(response.body.titulo).toBe('Laptop HP Actualizada');
        expect(response.body.precio).toBe(1400);
        expect(response.body.stock).toBe(15);
        expect(productoService.actualizarProducto).toHaveBeenCalledWith(
          productoId,
          datosActualizados
        );
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 al actualizar un producto inexistente", (done) => {
    const productoId = '507f1f77bcf86cd799439099';
    const datosActualizados = {
      titulo: 'Producto Actualizado'
    };

    productoService.actualizarProducto.mockReturnValue(
      Promise.reject(new ProductoNotFound('Producto no encontrado'))
    );

    request(app)
      .put(`/productos/${productoId}`)
      .send(datosActualizados)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Producto no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si se intenta actualizar con precio negativo", (done) => {
    const productoId = '507f1f77bcf86cd799439012';
    const datosInvalidos = {
      precio: -100
    };

    productoService.actualizarProducto.mockReturnValue(
      Promise.reject(new ValidationError('El precio no puede ser negativo'))
    );

    request(app)
      .put(`/productos/${productoId}`)
      .send(datosInvalidos)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('precio');
        done();
      })
      .catch(err => done(err));
  });

  it("debe actualizar solo el stock sin modificar otros campos", (done) => {
    const productoId = '507f1f77bcf86cd799439012';
    const datosActualizados = {
      stock: 20
    };

    const productoActualizado = {
      _id: productoId,
      titulo: 'Laptop HP',
      precio: 1500,
      stock: 20,
      descripcion: 'Laptop nueva',
      moneda: 'USD'
    };

    productoService.actualizarProducto.mockReturnValue(
      Promise.resolve(productoActualizado)
    );

    request(app)
      .put(`/productos/${productoId}`)
      .send(datosActualizados)
      .expect(200)
      .then(response => {
        expect(response.body.stock).toBe(20);
        expect(response.body.titulo).toBe('Laptop HP');
        expect(response.body.precio).toBe(1500);
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE ELIMINAR PRODUCTO
  // ========================================

  it("debe eliminar un producto (marcar como inactivo) y retornar 200", (done) => {
    const productoId = '507f1f77bcf86cd799439012';
    const productoEliminado = {
      _id: productoId,
      titulo: 'Laptop HP',
      activo: false
    };

    productoService.eliminar.mockReturnValue(
      Promise.resolve(productoEliminado)
    );

    request(app)
      .delete(`/productos/${productoId}`)
      .expect(200)
      .then(response => {
        expect(response.body._id).toBe(productoId);
        expect(response.body.activo).toBe(false);
        expect(productoService.eliminar).toHaveBeenCalledWith(productoId);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 al eliminar un producto inexistente", (done) => {
    const productoId = '507f1f77bcf86cd799439099';

    productoService.eliminar.mockReturnValue(
      Promise.reject(new ProductoNotFound('Producto no encontrado'))
    );

    request(app)
      .delete(`/productos/${productoId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Producto no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID del producto a eliminar es inválido", (done) => {
    const idInvalido = 'id-invalido-abc';

    request(app)
      .delete(`/productos/${idInvalido}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID inválido');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE ORDENAMIENTO
  // ========================================

  it("debe listar productos ordenados por precio ascendente", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 3,
      totalPaginas: 1,
      data: [
        { _id: '1', titulo: 'Producto A', precio: 10 },
        { _id: '2', titulo: 'Producto B', precio: 25 },
        { _id: '3', titulo: 'Producto C', precio: 50 }
      ]
    };

    productoService.listarPaginados.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/productos')
      .query({ ordenPrimario: 'precio' })
      .expect(200)
      .then(response => {
        const precios = response.body.data.map(p => p.precio);
        expect(precios[0]).toBeLessThanOrEqual(precios[1]);
        expect(precios[1]).toBeLessThanOrEqual(precios[2]);
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar productos ordenados por fecha de creación (más recientes primero)", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 2,
      totalPaginas: 1,
      data: [
        { _id: '1', titulo: 'Producto Nuevo', createdAt: new Date('2025-11-18') },
        { _id: '2', titulo: 'Producto Viejo', createdAt: new Date('2025-11-10') }
      ]
    };

    productoService.listarPaginados.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/productos')
      .query({ ordenPrimario: '-createdAt' })
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(2);
        done();
      })
      .catch(err => done(err));
  });
});
