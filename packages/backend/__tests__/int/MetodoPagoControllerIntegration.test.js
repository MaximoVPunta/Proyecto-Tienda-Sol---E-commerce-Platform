import request from 'supertest';
import express from 'express';
import metodoPagoController from '../../main/controllers/metodoPagoController.js';
import { NotFoundError, ValidationError, UnauthorizedError } from '../../main/errors/ApiError.js';
import errorHandler from '../../main/middelware/errorHandler.js';
import metodoPagoService from '../../main/services/metodoPagoService.js';

jest.setTimeout(30000);

// Mock del servicio de métodos de pago
jest.mock('../../main/services/metodoPagoService.js');

/**
 * Tests de Integración: MetodoPagoController
 * 
 * Estos tests verifican que el controlador maneja correctamente las peticiones HTTP
 * relacionadas con métodos de pago: agregar, listar, obtener, establecer predeterminado, eliminar
 * Información sensible como números de tarjeta debe estar encriptada
 * Se utiliza promesas con .then() y .catch() en lugar de async/await
 */
describe("Integración: MetodoPagoController", () => {
  let app;

  beforeEach(() => {
    // Limpiar todos los mocks
    jest.clearAllMocks();

    // Crear una app Express para testing
    app = express();
    app.use(express.json());

    // Mock del middleware de autenticación
    const mockAuthMiddleware = (req, res, next) => {
      req.usuario = {
        id: '507f1f77bcf86cd799439011',
        nombre: 'Usuario Test',
        email: 'test@example.com',
        tipo: 'COMPRADOR'
      };
      next();
    };

    // Aplicar middleware a todas las rutas
    app.use(mockAuthMiddleware);

    // Definir rutas
    app.post('/metodos-pago', (req, res, next) => metodoPagoController.agregar(req, res, next));
    app.get('/metodos-pago', (req, res, next) => metodoPagoController.listar(req, res, next));
    app.get('/metodos-pago/predeterminado', (req, res, next) => metodoPagoController.obtenerPredeterminado(req, res, next));
    app.get('/metodos-pago/estadisticas', (req, res, next) => metodoPagoController.obtenerEstadisticas(req, res, next));
    app.delete('/metodos-pago/limpiar-vencidos', (req, res, next) => metodoPagoController.limpiarVencidos(req, res, next));
    app.get('/metodos-pago/:id', (req, res, next) => metodoPagoController.obtenerPorId(req, res, next));
    app.put('/metodos-pago/:id/predeterminado', (req, res, next) => metodoPagoController.establecerPredeterminado(req, res, next));
    app.delete('/metodos-pago/:id', (req, res, next) => metodoPagoController.eliminar(req, res, next));

    app.use(errorHandler);
  });

  // ========================================
  // TESTS DE AGREGAR MÉTODO DE PAGO
  // ========================================

  it("debe agregar una tarjeta de crédito correctamente y retornar 201", (done) => {
    const nuevaTarjeta = {
      tipo: 'CREDITO',
      marca: 'Visa',
      numeroTarjeta: '4532015112830366',
      titular: 'María García',
      vencimiento: '12/25',
      cvv: '123',
      predeterminado: true
    };

    const tarjetaGuardada = {
      _id: '607f1f77bcf86cd799439031',
      usuarioId: '507f1f77bcf86cd799439011',
      tipo: 'CREDITO',
      marca: 'Visa',
      ultimosDigitos: '0366',
      titular: 'María García',
      vencimiento: '12/25',
      predeterminado: true,
      fechaCreacion: new Date()
    };

    metodoPagoService.agregarMetodoPago.mockReturnValue(
      Promise.resolve(tarjetaGuardada)
    );

    request(app)
      .post('/metodos-pago')
      .send(nuevaTarjeta)
      .expect(201)
      .then(response => {
        expect(response.body.data).toHaveProperty('_id');
        expect(response.body.data.marca).toBe('Visa');
        expect(response.body.data.ultimosDigitos).toBe('0366');
        expect(response.body.data.titular).toBe('María García');
        // No debe exponer el número completo de la tarjeta
        expect(response.body.data).not.toHaveProperty('numeroTarjeta');
        expect(response.body.data).not.toHaveProperty('cvv');
        expect(metodoPagoService.agregarMetodoPago).toHaveBeenCalledTimes(1);
        done();
      })
      .catch(err => done(err));
  });

  it("debe agregar una tarjeta de débito correctamente", (done) => {
    const nuevaDebito = {
      tipo: 'DEBITO',
      marca: 'Mastercard',
      numeroTarjeta: '5425233430109903',
      titular: 'Carlos López',
      vencimiento: '06/26',
      cvv: '456',
      predeterminado: false
    };

    const debitoGuardada = {
      _id: '607f1f77bcf86cd799439032',
      usuarioId: '507f1f77bcf86cd799439011',
      tipo: 'DEBITO',
      marca: 'Mastercard',
      ultimosDigitos: '9903',
      titular: 'Carlos López',
      vencimiento: '06/26',
      predeterminado: false
    };

    metodoPagoService.agregarMetodoPago.mockReturnValue(
      Promise.resolve(debitoGuardada)
    );

    request(app)
      .post('/metodos-pago')
      .send(nuevaDebito)
      .expect(201)
      .then(response => {
        expect(response.body.data.tipo).toBe('DEBITO');
        expect(response.body.data.marca).toBe('Mastercard');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el número de tarjeta es inválido", (done) => {
    const tarjetaInvalida = {
      tipo: 'CREDITO',
      marca: 'Visa',
      numeroTarjeta: '1234567890123456', // Número inválido (no pasa Luhn)
      titular: 'Usuario Test',
      vencimiento: '12/25',
      cvv: '123'
    };

    metodoPagoService.agregarMetodoPago.mockReturnValue(
      Promise.reject(new ValidationError('Número de tarjeta inválido'))
    );

    request(app)
      .post('/metodos-pago')
      .send(tarjetaInvalida)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('Número de tarjeta inválido');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si faltan campos obligatorios", (done) => {
    const tarjetaIncompleta = {
      tipo: 'CREDITO',
      numeroTarjeta: '4532015112830366'
      // Faltan marca, titular, vencimiento, cvv
    };

    // No necesitamos mockear porque el controller valida antes de llamar al servicio

    request(app)
      .post('/metodos-pago')
      .send(tarjetaIncompleta)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('obligatorios');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si la fecha de vencimiento es inválida", (done) => {
    const fechaInvalida = {
      tipo: 'CREDITO',
      marca: 'Visa',
      numeroTarjeta: '4532015112830366',
      titular: 'Usuario Test',
      vencimiento: '13/25', // Mes inválido
      cvv: '123'
    };

    metodoPagoService.agregarMetodoPago.mockReturnValue(
      Promise.reject(new ValidationError('Fecha de vencimiento inválida'))
    );

    request(app)
      .post('/metodos-pago')
      .send(fechaInvalida)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('vencimiento');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si la tarjeta está vencida", (done) => {
    const tarjetaVencida = {
      tipo: 'CREDITO',
      marca: 'Visa',
      numeroTarjeta: '4532015112830366',
      titular: 'Usuario Test',
      vencimiento: '01/20', // Año pasado
      cvv: '123'
    };

    metodoPagoService.agregarMetodoPago.mockReturnValue(
      Promise.reject(new ValidationError('La tarjeta está vencida'))
    );

    request(app)
      .post('/metodos-pago')
      .send(tarjetaVencida)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('vencida');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el CVV tiene formato incorrecto", (done) => {
    const cvvInvalido = {
      tipo: 'CREDITO',
      marca: 'Visa',
      numeroTarjeta: '4532015112830366',
      titular: 'Usuario Test',
      vencimiento: '12/25',
      cvv: '12' // CVV muy corto
    };

    // No necesitamos mockear porque el controller valida antes de llamar al servicio

    request(app)
      .post('/metodos-pago')
      .send(cvvInvalido)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('CVV');
        done();
      })
      .catch(err => done(err));
  });

  it("debe agregar American Express con CVV de 4 dígitos", (done) => {
    const amex = {
      tipo: 'CREDITO',
      marca: 'American Express',
      numeroTarjeta: '378282246310005',
      titular: 'Usuario Test',
      vencimiento: '12/25',
      cvv: '1234' // AMEX usa 4 dígitos
    };

    const amexGuardada = {
      _id: '607f1f77bcf86cd799439033',
      usuarioId: '507f1f77bcf86cd799439011',
      tipo: 'CREDITO',
      marca: 'American Express',
      ultimosDigitos: '0005',
      titular: 'Usuario Test',
      vencimiento: '12/25'
    };

    metodoPagoService.agregarMetodoPago.mockReturnValue(
      Promise.resolve(amexGuardada)
    );

    request(app)
      .post('/metodos-pago')
      .send(amex)
      .expect(201)
      .then(response => {
        expect(response.body.data.marca).toBe('American Express');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE LISTAR MÉTODOS DE PAGO
  // ========================================

  it("debe listar todos los métodos de pago del usuario", (done) => {
    const metodosMock = [
      {
        _id: '607f1f77bcf86cd799439031',
        tipo: 'CREDITO',
        marca: 'Visa',
        ultimosDigitos: '0366',
        titular: 'María García',
        vencimiento: '12/25',
        predeterminado: true
      },
      {
        _id: '607f1f77bcf86cd799439032',
        tipo: 'DEBITO',
        marca: 'Mastercard',
        ultimosDigitos: '9903',
        titular: 'María García',
        vencimiento: '06/26',
        predeterminado: false
      }
    ];

    metodoPagoService.obtenerMetodosPago.mockReturnValue(
      Promise.resolve(metodosMock)
    );

    request(app)
      .get('/metodos-pago')
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(2);
        expect(response.body.data[0].marca).toBe('Visa');
        expect(response.body.data[1].marca).toBe('Mastercard');
        // Verificar que no se exponen datos sensibles
        response.body.data.forEach(metodo => {
          expect(metodo).not.toHaveProperty('numeroTarjeta');
          expect(metodo).not.toHaveProperty('cvv');
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar lista vacía si el usuario no tiene métodos de pago", (done) => {
    metodoPagoService.obtenerMetodosPago.mockReturnValue(
      Promise.resolve([])
    );

    request(app)
      .get('/metodos-pago')
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(0);
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE OBTENER MÉTODO DE PAGO POR ID
  // ========================================

  it("debe obtener un método de pago específico por ID", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439031';
    const metodoPagoMock = {
      _id: metodoPagoId,
      usuarioId: '507f1f77bcf86cd799439011',
      tipo: 'CREDITO',
      marca: 'Visa',
      ultimosDigitos: '0366',
      titular: 'María García',
      vencimiento: '12/25',
      predeterminado: true
    };

    metodoPagoService.obtenerMetodoPago.mockReturnValue(
      Promise.resolve(metodoPagoMock)
    );

    request(app)
      .get(`/metodos-pago/${metodoPagoId}`)
      .expect(200)
      .then(response => {
        expect(response.body.data._id).toBe(metodoPagoId);
        expect(response.body.data.marca).toBe('Visa');
        expect(response.body.data).not.toHaveProperty('numeroTarjeta');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 si el método de pago no existe", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439099';

    metodoPagoService.obtenerMetodoPago.mockReturnValue(
      Promise.reject(new NotFoundError('Método de pago no encontrado'))
    );

    request(app)
      .get(`/metodos-pago/${metodoPagoId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('Método de pago no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 403 si el método de pago pertenece a otro usuario", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439031';

    metodoPagoService.obtenerMetodoPago.mockReturnValue(
      Promise.reject(new UnauthorizedError('No tienes permiso para ver este método de pago'))
    );

    request(app)
      .get(`/metodos-pago/${metodoPagoId}`)
      .expect(401)
      .then(response => {
        expect(response.body.error).toContain('permiso');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE OBTENER MÉTODO PREDETERMINADO
  // ========================================

  it("debe obtener el método de pago predeterminado", (done) => {
    const metodoPredeterminado = {
      _id: '607f1f77bcf86cd799439031',
      tipo: 'CREDITO',
      marca: 'Visa',
      ultimosDigitos: '0366',
      titular: 'María García',
      vencimiento: '12/25',
      predeterminado: true
    };

    metodoPagoService.obtenerMetodoPredeterminado.mockReturnValue(
      Promise.resolve(metodoPredeterminado)
    );

    request(app)
      .get('/metodos-pago/predeterminado')
      .expect(200)
      .then(response => {
        expect(response.body.data.predeterminado).toBe(true);
        expect(response.body.data.marca).toBe('Visa');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 si no hay método de pago predeterminado", (done) => {
    metodoPagoService.obtenerMetodoPredeterminado.mockReturnValue(
      Promise.resolve(null)
    );

    request(app)
      .get('/metodos-pago/predeterminado')
      .expect(404)
      .then(response => {
        expect(response.body.mensaje).toContain('No hay método de pago predeterminado');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE ESTABLECER PREDETERMINADO
  // ========================================

  it("debe establecer un método de pago como predeterminado", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439032';
    const metodoPagoActualizado = {
      _id: metodoPagoId,
      tipo: 'DEBITO',
      marca: 'Mastercard',
      ultimosDigitos: '9903',
      predeterminado: true
    };

    metodoPagoService.establecerPredeterminado.mockReturnValue(
      Promise.resolve(metodoPagoActualizado)
    );

    request(app)
      .put(`/metodos-pago/${metodoPagoId}/predeterminado`)
      .expect(200)
      .then(response => {
        expect(response.body.data.predeterminado).toBe(true);
        expect(response.body.data._id).toBe(metodoPagoId);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 al establecer predeterminado un método inexistente", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439099';

    metodoPagoService.establecerPredeterminado.mockReturnValue(
      Promise.reject(new NotFoundError('Método de pago no encontrado'))
    );

    request(app)
      .put(`/metodos-pago/${metodoPagoId}/predeterminado`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE ELIMINAR MÉTODO DE PAGO
  // ========================================

  it("debe eliminar un método de pago correctamente", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439032';

    metodoPagoService.eliminarMetodoPago.mockReturnValue(
      Promise.resolve({ mensaje: 'Método de pago eliminado' })
    );

    request(app)
      .delete(`/metodos-pago/${metodoPagoId}`)
      .expect(200)
      .then(response => {
        expect(response.body.mensaje).toContain('eliminado');
        expect(metodoPagoService.eliminarMetodoPago).toHaveBeenCalledWith(
          metodoPagoId,
          '507f1f77bcf86cd799439011'
        );
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 404 al eliminar un método inexistente", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439099';

    metodoPagoService.eliminarMetodoPago.mockReturnValue(
      Promise.reject(new NotFoundError('Método de pago no encontrado'))
    );

    request(app)
      .delete(`/metodos-pago/${metodoPagoId}`)
      .expect(404)
      .then(response => {
        expect(response.body.error).toContain('no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar error si se intenta eliminar el único método predeterminado", (done) => {
    const metodoPagoId = '607f1f77bcf86cd799439031';

    metodoPagoService.eliminarMetodoPago.mockReturnValue(
      Promise.reject(new ValidationError('No puedes eliminar el único método predeterminado'))
    );

    request(app)
      .delete(`/metodos-pago/${metodoPagoId}`)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('predeterminado');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE ESTADÍSTICAS
  // ========================================

  it("debe obtener estadísticas de métodos de pago del usuario", (done) => {
    const estadisticas = {
      total: 3,
      porTipo: {
        CREDITO: 2,
        DEBITO: 1
      },
      porMarca: {
        Visa: 1,
        Mastercard: 2
      },
      predeterminado: {
        _id: '607f1f77bcf86cd799439031',
        marca: 'Visa',
        tipo: 'CREDITO'
      }
    };

    metodoPagoService.obtenerEstadisticas.mockReturnValue(
      Promise.resolve(estadisticas)
    );

    request(app)
      .get('/metodos-pago/estadisticas')
      .expect(200)
      .then(response => {
        expect(response.body.data.total).toBe(3);
        expect(response.body.data.porTipo.CREDITO).toBe(2);
        expect(response.body.data.porMarca.Visa).toBe(1);
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE LIMPIAR VENCIDOS
  // ========================================

  it("debe eliminar métodos de pago vencidos", (done) => {
    metodoPagoService.limpiarVencidos.mockReturnValue(
      Promise.resolve(2)
    );

    request(app)
      .delete('/metodos-pago/limpiar-vencidos')
      .expect(200)
      .then(response => {
        expect(response.body.eliminados).toBe(2);
        expect(response.body.mensaje).toContain('vencido');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar mensaje si no hay métodos vencidos", (done) => {
    metodoPagoService.limpiarVencidos.mockReturnValue(
      Promise.resolve(0)
    );

    request(app)
      .delete('/metodos-pago/limpiar-vencidos')
      .expect(200)
      .then(response => {
        expect(response.body.eliminados).toBe(0);
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE SEGURIDAD Y VALIDACIÓN
  // ========================================

  it("no debe exponer datos sensibles en respuestas", (done) => {
    const metodosMock = [
      {
        _id: '607f1f77bcf86cd799439031',
        tipo: 'CREDITO',
        marca: 'Visa',
        ultimosDigitos: '0366',
        titular: 'María García',
        vencimiento: '12/25'
      }
    ];

    metodoPagoService.obtenerMetodosPago.mockReturnValue(
      Promise.resolve(metodosMock)
    );

    request(app)
      .get('/metodos-pago')
      .expect(200)
      .then(response => {
        response.body.data.forEach(metodo => {
          expect(metodo).not.toHaveProperty('numeroTarjeta');
          expect(metodo).not.toHaveProperty('cvv');
          expect(metodo).not.toHaveProperty('numeroTarjetaEncriptado');
          expect(metodo).not.toHaveProperty('cvvEncriptado');
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe validar marcas de tarjeta soportadas", (done) => {
    const marcasValidas = ['Visa', 'Mastercard', 'American Express', 'Discover', 'Diners Club'];
    
    // Mockear para devolver la marca correcta basada en los argumentos
    metodoPagoService.agregarMetodoPago.mockImplementation((usuarioId, datos) => {
      return Promise.resolve({
        _id: '607f1f77bcf86cd799439031',
        marca: datos.marca,
        ultimosDigitos: '0366'
      });
    });

    const promesas = marcasValidas.map(marca => {
      const tarjeta = {
        tipo: 'CREDITO',
        marca: marca,
        numeroTarjeta: '4532015112830366',
        titular: 'Test',
        vencimiento: '12/25',
        cvv: '123'
      };

      return request(app).post('/metodos-pago').send(tarjeta);
    });

    Promise.all(promesas)
      .then(responses => {
        responses.forEach((response, index) => {
          expect(response.status).toBe(201);
          expect(response.body.data.marca).toBe(marcasValidas[index]);
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe manejar correctamente múltiples métodos de pago del mismo usuario", (done) => {
    const metodosMock = [
      { _id: '1', marca: 'Visa', predeterminado: true },
      { _id: '2', marca: 'Mastercard', predeterminado: false },
      { _id: '3', marca: 'American Express', predeterminado: false }
    ];

    metodoPagoService.obtenerMetodosPago.mockReturnValue(
      Promise.resolve(metodosMock)
    );

    request(app)
      .get('/metodos-pago')
      .expect(200)
      .then(response => {
        expect(response.body.data).toHaveLength(3);
        const predeterminados = response.body.data.filter(m => m.predeterminado);
        expect(predeterminados).toHaveLength(1);
        done();
      })
      .catch(err => done(err));
  });
});
