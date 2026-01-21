import request from 'supertest';
import express from 'express';
import { UsuarioController } from '../../main/controllers/usuarioController.js';
import { NotFoundError, ValidationError } from '../../main/errors/ApiError.js';
import errorHandler from '../../main/middelware/errorHandler.js';

jest.setTimeout(30000);

/**
 * Tests de Integración: UsuarioController
 * 
 * Estos tests verifican que el controlador maneja correctamente las peticiones HTTP
 * y se integra adecuadamente con los servicios (con servicios mockeados)
 * Se utiliza promesas con .then() y .catch() en lugar de async/await
 */
describe("Integración: UsuarioController", () => {
  let app;
  let mockUsuarioService;
  let mockPedidoService;
  let mockNotificacionService;

  beforeEach(() => {
    // Mock de los servicios
    mockUsuarioService = {
      crear: jest.fn(),
      listar: jest.fn(),
      obtenerPorId: jest.fn(),
      eliminar: jest.fn()
    };

    mockPedidoService = {
      listarPorUsuario: jest.fn(),
      obtenerPedidoPorUsuario: jest.fn()
    };

    mockNotificacionService = {
      listarTodasPorUsuario: jest.fn(),
      listarNoLeidasPorUsuario: jest.fn(),
      listarLeidasPorUsuario: jest.fn(),
      obtenerPorUsuario: jest.fn()
    };

    // Crear una app Express para testing
    app = express();
    app.use(express.json());

    const controller = new UsuarioController(
      mockUsuarioService,
      mockPedidoService,
      mockNotificacionService
    );

    // Definir rutas
    app.post('/usuarios', (req, res, next) => controller.crear(req, res, next));
    app.get('/usuarios', (req, res, next) => controller.listar(req, res, next));
    app.get('/usuarios/:id', (req, res, next) => controller.obtenerPorId(req, res, next));
    app.delete('/usuarios/:id', (req, res, next) => controller.eliminar(req, res, next));
    app.get('/usuarios/:id/pedidos', (req, res, next) => controller.listarPedidos(req, res, next));
    app.get('/usuarios/:usuarioId/pedidos/:pedidoId', (req, res, next) => controller.obtenerPedidoEspecifico(req, res, next));
    app.get('/usuarios/:id/notificaciones', (req, res, next) => controller.listarNotificaciones(req, res, next));
    app.get('/usuarios/:id/notificaciones/no-leidas', (req, res, next) => controller.listarNotificacionesNoLeidas(req, res, next));
    app.get('/usuarios/:id/notificaciones/leidas', (req, res, next) => controller.listarNotificacionesLeidas(req, res, next));
    app.get('/usuarios/:usuarioId/notificaciones/:notificacionId', (req, res, next) => controller.obtenerNotificacionEspecifica(req, res, next));

    app.use(errorHandler);
  });

  // ========================================
  // TESTS DE CREACIÓN DE USUARIO
  // ========================================

  it("debe crear un usuario comprador correctamente y retornar 201", (done) => {
    const nuevoUsuario = {
      nombre: 'María García',
      email: 'maria@example.com',
      password: 'Password123!',
      telefono: '1234567890',
      tipo: 'COMPRADOR'
    };

    const usuarioCreado = {
      _id: '507f1f77bcf86cd799439011',
      nombre: 'María García',
      email: 'maria@example.com',
      telefono: '1234567890',
      tipo: 'COMPRADOR',
      fechaAlta: new Date(),
      metodosPago: []
    };

    mockUsuarioService.crear.mockReturnValue(
      Promise.resolve(usuarioCreado)
    );

    request(app)
      .post('/usuarios')
      .send(nuevoUsuario)
      .expect(201)
      .then(response => {
        expect(response.body).toHaveProperty('_id');
        expect(response.body.nombre).toBe('María García');
        expect(response.body.email).toBe('maria@example.com');
        expect(response.body.tipo).toBe('COMPRADOR');
        expect(response.body).not.toHaveProperty('password');
        expect(mockUsuarioService.crear).toHaveBeenCalledTimes(1);
        done();
      })
      .catch(err => done(err));
  });

  it("debe crear un usuario vendedor correctamente", (done) => {
    const nuevoVendedor = {
      nombre: 'Carlos Vendedor',
      email: 'carlos@example.com',
      password: 'Password123!',
      telefono: '9876543210',
      tipo: 'VENDEDOR'
    };

    const vendedorCreado = {
      _id: '507f1f77bcf86cd799439012',
      ...nuevoVendedor,
      fechaAlta: new Date()
    };
    delete vendedorCreado.password;

    mockUsuarioService.crear.mockReturnValue(
      Promise.resolve(vendedorCreado)
    );

    request(app)
      .post('/usuarios')
      .send(nuevoVendedor)
      .expect(201)
      .then(response => {
        expect(response.body.tipo).toBe('VENDEDOR');
        expect(response.body.nombre).toBe('Carlos Vendedor');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si faltan campos obligatorios al crear usuario", (done) => {
    const usuarioIncompleto = {
      email: 'usuario@example.com'
      // Falta nombre y tipo
    };

    mockUsuarioService.crear.mockReturnValue(
      Promise.reject(new ValidationError('Datos de usuario incompletos'))
    );

    request(app)
      .post('/usuarios')
      .send(usuarioIncompleto)
      .expect(400)
      .then(response => {
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('Datos de usuario incompletos');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el email ya está registrado", (done) => {
    const usuarioDuplicado = {
      nombre: 'Usuario Duplicado',
      email: 'existente@example.com',
      password: 'Password123!',
      tipo: 'COMPRADOR'
    };

    mockUsuarioService.crear.mockReturnValue(
      Promise.reject(new ValidationError('El email ya está registrado'))
    );

    request(app)
      .post('/usuarios')
      .send(usuarioDuplicado)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('email');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el tipo de usuario es inválido", (done) => {
    const usuarioInvalido = {
      nombre: 'Usuario Test',
      email: 'test@example.com',
      password: 'Password123!',
      tipo: 'TIPO_INVALIDO'
    };

    mockUsuarioService.crear.mockReturnValue(
      Promise.reject(new ValidationError('Tipo de usuario inválido'))
    );

    request(app)
      .post('/usuarios')
      .send(usuarioInvalido)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('Tipo de usuario inválido');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE LISTAR USUARIOS
  // ========================================

  it("debe listar usuarios paginados correctamente", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 25,
      totalPaginas: 3,
      data: [
        {
          _id: '507f1f77bcf86cd799439011',
          nombre: 'María García',
          email: 'maria@example.com',
          tipo: 'COMPRADOR'
        },
        {
          _id: '507f1f77bcf86cd799439012',
          nombre: 'Carlos Vendedor',
          email: 'carlos@example.com',
          tipo: 'VENDEDOR'
        }
      ]
    };

    mockUsuarioService.listar.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/usuarios')
      .query({ page: 1, limit: 10 })
      .expect(200)
      .then(response => {
        expect(response.body.pagina).toBe(1);
        expect(response.body.total).toBe(25);
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data[0].nombre).toBe('María García');
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar usuarios filtrados por tipo", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 5,
      totalPaginas: 1,
      data: [
        {
          _id: '507f1f77bcf86cd799439012',
          nombre: 'Carlos Vendedor',
          tipo: 'VENDEDOR'
        }
      ]
    };

    mockUsuarioService.listar.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/usuarios')
      .query({ tipo: 'VENDEDOR' })
      .expect(200)
      .then(response => {
        response.body.data.forEach(usuario => {
          expect(usuario.tipo).toBe('VENDEDOR');
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar lista vacía si no hay usuarios", (done) => {
    const resultadoMock = {
      pagina: 1,
      porPagina: 10,
      total: 0,
      totalPaginas: 0,
      data: []
    };

    mockUsuarioService.listar.mockReturnValue(
      Promise.resolve(resultadoMock)
    );

    request(app)
      .get('/usuarios')
      .expect(204)
      .then(response => {
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE OBTENER USUARIO POR ID
  // ========================================

  it("debe retornar un usuario existente por ID con status 200", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const usuarioMock = {
      _id: usuarioId,
      nombre: 'María García',
      email: 'maria@example.com',
      telefono: '1234567890',
      tipo: 'COMPRADOR',
      fechaAlta: new Date(),
      metodosPago: []
    };

    mockUsuarioService.obtenerPorId.mockReturnValue(
      Promise.resolve(usuarioMock)
    );

    request(app)
      .get(`/usuarios/${usuarioId}`)
      .expect(200)
      .then(response => {
        expect(response.body._id).toBe(usuarioId);
        expect(response.body.nombre).toBe('María García');
        expect(response.body.email).toBe('maria@example.com');
        expect(response.body).not.toHaveProperty('password');
        expect(mockUsuarioService.obtenerPorId).toHaveBeenCalledWith(usuarioId);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 si el usuario no existe", (done) => {
    const usuarioId = '507f1f77bcf86cd799439099';

    mockUsuarioService.obtenerPorId.mockReturnValue(
      Promise.reject(new NotFoundError('Usuario no encontrado'))
    );

    request(app)
      .get(`/usuarios/${usuarioId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Usuario no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID del usuario es inválido", (done) => {
    const idInvalido = 'id-invalido-123';

    request(app)
      .get(`/usuarios/${idInvalido}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID inválido');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE ELIMINAR USUARIO
  // ========================================

  it("debe eliminar un usuario correctamente y retornar 200", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const usuarioEliminado = {
      _id: usuarioId,
      nombre: 'María García',
      email: 'maria@example.com',
      tipo: 'COMPRADOR'
    };

    mockUsuarioService.eliminar.mockReturnValue(
      Promise.resolve(usuarioEliminado)
    );

    request(app)
      .delete(`/usuarios/${usuarioId}`)
      .expect(200)
      .then(response => {
        expect(response.body._id).toBe(usuarioId);
        expect(mockUsuarioService.eliminar).toHaveBeenCalledWith(usuarioId);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 al eliminar un usuario inexistente", (done) => {
    const usuarioId = '507f1f77bcf86cd799439099';

    mockUsuarioService.eliminar.mockReturnValue(
      Promise.reject(new NotFoundError('Usuario no encontrado'))
    );

    request(app)
      .delete(`/usuarios/${usuarioId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Usuario no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID del usuario a eliminar es inválido", (done) => {
    const idInvalido = 'id-invalido-abc';

    request(app)
      .delete(`/usuarios/${idInvalido}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID inválido');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE PEDIDOS DEL USUARIO
  // ========================================

  it("debe listar pedidos de un usuario correctamente", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const resultadoPedidos = {
      pagina: 1,
      porPagina: 10,
      total: 3,
      totalPaginas: 1,
      data: [
        {
          _id: '607f1f77bcf86cd799439021',
          numeroPedido: 1001,
          comprador: usuarioId,
          total: 150,
          estado: 'PENDIENTE',
          fechaCreacion: new Date()
        },
        {
          _id: '607f1f77bcf86cd799439022',
          numeroPedido: 1002,
          comprador: usuarioId,
          total: 250,
          estado: 'CONFIRMADO',
          fechaCreacion: new Date()
        }
      ]
    };

    mockPedidoService.listarPorUsuario.mockReturnValue(
      Promise.resolve(resultadoPedidos)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/pedidos`)
      .query({ page: 1, limit: 10 })
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data[0].numeroPedido).toBe(1001);
        expect(response.body.data[0].estado).toBe('PENDIENTE');
        expect(mockPedidoService.listarPorUsuario).toHaveBeenCalledWith(
          usuarioId,
          "1",
          "10",
          undefined,
          undefined
        );
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar pedidos filtrados por estado", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const resultadoPedidos = {
      pagina: 1,
      porPagina: 10,
      total: 1,
      totalPaginas: 1,
      data: [
        {
          _id: '607f1f77bcf86cd799439022',
          numeroPedido: 1002,
          comprador: usuarioId,
          estado: 'ENTREGADO'
        }
      ]
    };

    mockPedidoService.listarPorUsuario.mockReturnValue(
      Promise.resolve(resultadoPedidos)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/pedidos`)
      .query({ estado: 'ENTREGADO' })
      .expect(200)
      .then(response => {
        response.body.data.forEach(pedido => {
          expect(pedido.estado).toBe('ENTREGADO');
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar un pedido específico del usuario", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const pedidoId = '607f1f77bcf86cd799439021';
    const pedidoMock = {
      _id: pedidoId,
      numeroPedido: 1001,
      comprador: {
        _id: usuarioId,
        nombre: 'María García'
      },
      items: [
        {
          producto: {
            titulo: 'Laptop HP',
            precio: 1500
          },
          cantidad: 1,
          precioUnitario: 1500
        }
      ],
      total: 1500,
      estado: 'PENDIENTE',
      direccionEntrega: {
        calle: 'Av. Principal',
        altura: '123',
        ciudad: 'Buenos Aires'
      }
    };

    mockPedidoService.obtenerPedidoPorUsuario.mockReturnValue(
      Promise.resolve(pedidoMock)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/pedidos/${pedidoId}`)
      .expect(200)
      .then(response => {
        expect(response.body._id).toBe(pedidoId);
        expect(response.body.numeroPedido).toBe(1001);
        expect(response.body.comprador._id).toBe(usuarioId);
        expect(response.body.items).toHaveLength(1);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 si el pedido no pertenece al usuario", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const pedidoId = '607f1f77bcf86cd799439099';

    mockPedidoService.obtenerPedidoPorUsuario.mockReturnValue(
      Promise.reject(new NotFoundError('Pedido no encontrado para este usuario'))
    );

    request(app)
      .get(`/usuarios/${usuarioId}/pedidos/${pedidoId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Pedido no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar lista vacía si el usuario no tiene pedidos", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const resultadoVacio = {
      pagina: 1,
      porPagina: 10,
      total: 0,
      totalPaginas: 0,
      data: []
    };

    mockPedidoService.listarPorUsuario.mockReturnValue(
      Promise.resolve(resultadoVacio)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/pedidos`)
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(0);
        expect(response.body.total).toBe(0);
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE NOTIFICACIONES DEL USUARIO
  // ========================================

  it("debe listar todas las notificaciones de un usuario", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const resultadoNotificaciones = {
      pagina: 1,
      porPagina: 10,
      total: 5,
      totalPaginas: 1,
      data: [
        {
          _id: '707f1f77bcf86cd799439031',
          usuarioDestino: usuarioId,
          mensaje: 'Tu pedido ha sido confirmado',
          leida: false,
          fechaAlta: new Date()
        },
        {
          _id: '707f1f77bcf86cd799439032',
          usuarioDestino: usuarioId,
          mensaje: 'Tu pedido ha sido enviado',
          leida: true,
          fechaAlta: new Date(),
          fechaLeida: new Date()
        }
      ]
    };

    mockNotificacionService.listarTodasPorUsuario.mockReturnValue(
      Promise.resolve(resultadoNotificaciones)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/notificaciones`)
      .query({ page: 1, limit: 10 })
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data[0].mensaje).toBe('Tu pedido ha sido confirmado');
        expect(mockNotificacionService.listarTodasPorUsuario).toHaveBeenCalledWith(
          usuarioId,
          "1",
          "10"
        );
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar solo notificaciones no leídas", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const resultadoNoLeidas = {
      pagina: 1,
      porPagina: 10,
      total: 3,
      totalPaginas: 1,
      data: [
        {
          _id: '707f1f77bcf86cd799439031',
          usuarioDestino: usuarioId,
          mensaje: 'Notificación no leída 1',
          leida: false
        },
        {
          _id: '707f1f77bcf86cd799439033',
          usuarioDestino: usuarioId,
          mensaje: 'Notificación no leída 2',
          leida: false
        }
      ]
    };

    mockNotificacionService.listarNoLeidasPorUsuario.mockReturnValue(
      Promise.resolve(resultadoNoLeidas)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/notificaciones/no-leidas`)
      .expect(200)
      .then(response => {
        response.body.data.forEach(notif => {
          expect(notif.leida).toBe(false);
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe listar solo notificaciones leídas", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const resultadoLeidas = {
      pagina: 1,
      porPagina: 10,
      total: 2,
      totalPaginas: 1,
      data: [
        {
          _id: '707f1f77bcf86cd799439032',
          usuarioDestino: usuarioId,
          mensaje: 'Notificación leída',
          leida: true,
          fechaLeida: new Date()
        }
      ]
    };

    mockNotificacionService.listarLeidasPorUsuario.mockReturnValue(
      Promise.resolve(resultadoLeidas)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/notificaciones/leidas`)
      .expect(200)
      .then(response => {
        response.body.data.forEach(notif => {
          expect(notif.leida).toBe(true);
          expect(notif).toHaveProperty('fechaLeida');
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe obtener una notificación específica del usuario", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const notificacionId = '707f1f77bcf86cd799439031';
    const notificacionMock = {
      _id: notificacionId,
      usuarioDestino: {
        _id: usuarioId,
        nombre: 'María García'
      },
      mensaje: 'Tu pedido #1001 ha sido confirmado',
      leida: false,
      fechaAlta: new Date()
    };

    mockNotificacionService.obtenerPorUsuario.mockReturnValue(
      Promise.resolve(notificacionMock)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/notificaciones/${notificacionId}`)
      .expect(200)
      .then(response => {
        expect(response.body._id).toBe(notificacionId);
        expect(response.body.mensaje).toContain('pedido #1001');
        expect(response.body.usuarioDestino._id).toBe(usuarioId);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 si la notificación no existe", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const notificacionId = '707f1f77bcf86cd799439099';

    mockNotificacionService.obtenerPorUsuario.mockReturnValue(
      Promise.reject(new NotFoundError('Notificación no encontrada'))
    );

    request(app)
      .get(`/usuarios/${usuarioId}/notificaciones/${notificacionId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Notificación no encontrada');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar lista vacía si el usuario no tiene notificaciones", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const resultadoVacio = {
      pagina: 1,
      porPagina: 10,
      total: 0,
      totalPaginas: 0,
      data: []
    };

    mockNotificacionService.listarTodasPorUsuario.mockReturnValue(
      Promise.resolve(resultadoVacio)
    );

    request(app)
      .get(`/usuarios/${usuarioId}/notificaciones`)
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(0);
        expect(response.body.total).toBe(0);
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE VALIDACIÓN DE IDS
  // ========================================

  it("debe retornar 400 si el ID del usuario es inválido al listar pedidos", (done) => {
    const idInvalido = 'id-invalido';

    request(app)
      .get(`/usuarios/${idInvalido}/pedidos`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID inválido');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID del usuario es inválido al listar notificaciones", (done) => {
    const idInvalido = 'id-invalido';

    request(app)
      .get(`/usuarios/${idInvalido}/notificaciones`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID inválido');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID del pedido es inválido", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const pedidoIdInvalido = 'pedido-invalido';

    request(app)
      .get(`/usuarios/${usuarioId}/pedidos/${pedidoIdInvalido}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID de pedido inválido');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el ID de la notificación es inválido", (done) => {
    const usuarioId = '507f1f77bcf86cd799439011';
    const notificacionIdInvalido = 'notif-invalida';

    request(app)
      .get(`/usuarios/${usuarioId}/notificaciones/${notificacionIdInvalido}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('ID de notificación inválido');
        done();
      })
      .catch(err => done(err));
  });
});
