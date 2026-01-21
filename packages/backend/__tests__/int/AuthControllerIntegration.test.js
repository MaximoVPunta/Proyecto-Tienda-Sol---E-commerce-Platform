import request from 'supertest';
import express from 'express';
import authController from '../../main/controllers/authController.js';
import { ValidationError, UnauthorizedError } from '../../main/errors/ApiError.js';
import errorHandler from '../../main/middelware/errorHandler.js';
import authService from '../../main/services/authService.js';

jest.setTimeout(30000);

// Mock del servicio de autenticación
jest.mock('../../main/services/authService.js');

/**
 * Tests de Integración: AuthController
 * 
 * Estos tests verifican que el controlador maneja correctamente las peticiones HTTP
 * relacionadas con autenticación: registro, login, cambio de password, refresh token
 * Se utiliza promesas con .then() y .catch() en lugar de async/await
 */
describe("Integración: AuthController", () => {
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

    // Definir rutas
    app.post('/auth/registro', (req, res, next) => authController.registrar(req, res, next));
    app.post('/auth/login', (req, res, next) => authController.login(req, res, next));
    app.post('/auth/cambiar-password', mockAuthMiddleware, (req, res, next) => authController.cambiarPassword(req, res, next));
    app.get('/auth/perfil', mockAuthMiddleware, (req, res, next) => authController.obtenerPerfil(req, res, next));
    app.post('/auth/refresh', mockAuthMiddleware, (req, res, next) => authController.refreshToken(req, res, next));

    app.use(errorHandler);
  });

  // ========================================
  // TESTS DE REGISTRO
  // ========================================

  it("debe registrar un usuario comprador correctamente y retornar 201", (done) => {
    const nuevoUsuario = {
      nombre: 'María García',
      email: 'maria@example.com',
      password: 'Password123!@#',
      telefono: '1234567890',
      tipo: 'COMPRADOR'
    };

    const respuestaMock = {
      usuario: {
        _id: '507f1f77bcf86cd799439011',
        nombre: 'María García',
        email: 'maria@example.com',
        telefono: '1234567890',
        tipo: 'COMPRADOR',
        fechaAlta: new Date()
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      expiresIn: '15m'
    };

    authService.registrar.mockReturnValue(
      Promise.resolve(respuestaMock)
    );

    request(app)
      .post('/auth/registro')
      .send(nuevoUsuario)
      .expect(201)
      .then(response => {
        expect(response.body).toHaveProperty('usuario');
        expect(response.body).toHaveProperty('token');
        expect(response.body.usuario.nombre).toBe('María García');
        expect(response.body.usuario.email).toBe('maria@example.com');
        expect(response.body.usuario).not.toHaveProperty('password');
        expect(authService.registrar).toHaveBeenCalledTimes(1);
        done();
      })
      .catch(err => done(err));
  });

  it("debe registrar un usuario vendedor correctamente", (done) => {
    const nuevoVendedor = {
      nombre: 'Carlos Vendedor',
      email: 'carlos@example.com',
      password: 'SecurePass123!@#',
      telefono: '9876543210',
      tipo: 'VENDEDOR'
    };

    const respuestaMock = {
      usuario: {
        _id: '507f1f77bcf86cd799439012',
        nombre: 'Carlos Vendedor',
        email: 'carlos@example.com',
        tipo: 'VENDEDOR',
        fechaAlta: new Date()
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      expiresIn: '15m'
    };

    authService.registrar.mockReturnValue(
      Promise.resolve(respuestaMock)
    );

    request(app)
      .post('/auth/registro')
      .send(nuevoVendedor)
      .expect(201)
      .then(response => {
        expect(response.body.usuario.tipo).toBe('VENDEDOR');
        expect(response.body.usuario.nombre).toBe('Carlos Vendedor');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si faltan campos obligatorios al registrar", (done) => {
    const usuarioIncompleto = {
      email: 'incompleto@example.com',
      password: 'Password123!@#'
      // Falta nombre y tipo
    };

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('Nombre y tipo son obligatorios'))
    );

    request(app)
      .post('/auth/registro')
      .send(usuarioIncompleto)
      .expect(400)
      .then(response => {
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('obligatorios');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si la contraseña es débil", (done) => {
    const usuarioPasswordDebil = {
      nombre: 'Usuario Test',
      email: 'test@example.com',
      password: '123',
      tipo: 'COMPRADOR'
    };

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('La contraseña debe tener al menos 6 caracteres, incluir mayúsculas, minúsculas, números y símbolos'))
    );

    request(app)
      .post('/auth/registro')
      .send(usuarioPasswordDebil)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('contraseña');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el email ya está registrado", (done) => {
    const usuarioDuplicado = {
      nombre: 'Usuario Test',
      email: 'existente@example.com',
      password: 'Password123!@#',
      tipo: 'COMPRADOR'
    };

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('El email ya está registrado'))
    );

    request(app)
      .post('/auth/registro')
      .send(usuarioDuplicado)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('email');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si el formato del email es inválido", (done) => {
    const emailInvalido = {
      nombre: 'Usuario Test',
      email: 'email-invalido',
      password: 'Password123!@#',
      tipo: 'COMPRADOR'
    };

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('Formato de email inválido'))
    );

    request(app)
      .post('/auth/registro')
      .send(emailInvalido)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('email');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si falta incluir mayúscula en la contraseña", (done) => {
    const passwordSinMayuscula = {
      nombre: 'Usuario Test',
      email: 'test@example.com',
      password: 'password123!@#',
      tipo: 'COMPRADOR'
    };

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('La contraseña debe incluir al menos una letra mayúscula'))
    );

    request(app)
      .post('/auth/registro')
      .send(passwordSinMayuscula)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('mayúscula');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si falta incluir número en la contraseña", (done) => {
    const passwordSinNumero = {
      nombre: 'Usuario Test',
      email: 'test@example.com',
      password: 'Password!@#',
      tipo: 'COMPRADOR'
    };

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('La contraseña debe incluir al menos un número'))
    );

    request(app)
      .post('/auth/registro')
      .send(passwordSinNumero)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('número');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si falta incluir símbolo en la contraseña", (done) => {
    const passwordSinSimbolo = {
      nombre: 'Usuario Test',
      email: 'test@example.com',
      password: 'Password123',
      tipo: 'COMPRADOR'
    };

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('La contraseña debe incluir al menos un símbolo'))
    );

    request(app)
      .post('/auth/registro')
      .send(passwordSinSimbolo)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('símbolo');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE LOGIN
  // ========================================

  it("debe hacer login correctamente con credenciales válidas y retornar 200", (done) => {
    const credenciales = {
      email: 'maria@example.com',
      password: 'Password123!@#'
    };

    const respuestaMock = {
      usuario: {
        _id: '507f1f77bcf86cd799439011',
        nombre: 'María García',
        email: 'maria@example.com',
        tipo: 'COMPRADOR'
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      expiresIn: '15m'
    };

    authService.login.mockReturnValue(
      Promise.resolve(respuestaMock)
    );

    request(app)
      .post('/auth/login')
      .send(credenciales)
      .expect(200)
      .then(response => {
        expect(response.body).toHaveProperty('usuario');
        expect(response.body).toHaveProperty('token');
        expect(response.body.usuario.email).toBe('maria@example.com');
        expect(response.body.usuario).not.toHaveProperty('password');
        expect(authService.login).toHaveBeenCalledWith(credenciales);
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 401 si las credenciales son incorrectas", (done) => {
    const credencialesIncorrectas = {
      email: 'maria@example.com',
      password: 'PasswordIncorrecta'
    };

    authService.login.mockReturnValue(
      Promise.reject(new UnauthorizedError('Credenciales incorrectas'))
    );

    request(app)
      .post('/auth/login')
      .send(credencialesIncorrectas)
      .expect(401)
      .then(response => {
        expect(response.body.error).toContain('Credenciales incorrectas');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 401 si el usuario no existe", (done) => {
    const credencialesNoExistente = {
      email: 'noexiste@example.com',
      password: 'Password123!@#'
    };

    authService.login.mockReturnValue(
      Promise.reject(new UnauthorizedError('Usuario no encontrado'))
    );

    request(app)
      .post('/auth/login')
      .send(credencialesNoExistente)
      .expect(401)
      .then(response => {
        expect(response.body.error).toContain('Usuario no encontrado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si faltan credenciales al hacer login", (done) => {
    const credencialesIncompletas = {
      email: 'maria@example.com'
      // Falta password
    };

    authService.login.mockReturnValue(
      Promise.reject(new ValidationError('Email y password son obligatorios'))
    );

    request(app)
      .post('/auth/login')
      .send(credencialesIncompletas)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('obligatorios');
        done();
      })
      .catch(err => done(err));
  });

  it("debe hacer login de vendedor correctamente", (done) => {
    const credencialesVendedor = {
      email: 'vendedor@example.com',
      password: 'Password123!@#'
    };

    const respuestaMock = {
      usuario: {
        _id: '507f1f77bcf86cd799439012',
        nombre: 'Carlos Vendedor',
        email: 'vendedor@example.com',
        tipo: 'VENDEDOR'
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      expiresIn: '15m'
    };

    authService.login.mockReturnValue(
      Promise.resolve(respuestaMock)
    );

    request(app)
      .post('/auth/login')
      .send(credencialesVendedor)
      .expect(200)
      .then(response => {
        expect(response.body.usuario.tipo).toBe('VENDEDOR');
        done();
      })
      .catch(err => done(err));
  });

  it("debe hacer login de admin correctamente", (done) => {
    const credencialesAdmin = {
      email: 'admin@example.com',
      password: 'Admin123!@#'
    };

    const respuestaMock = {
      usuario: {
        _id: '507f1f77bcf86cd799439013',
        nombre: 'Admin',
        email: 'admin@example.com',
        tipo: 'ADMIN'
      },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      expiresIn: '15m'
    };

    authService.login.mockReturnValue(
      Promise.resolve(respuestaMock)
    );

    request(app)
      .post('/auth/login')
      .send(credencialesAdmin)
      .expect(200)
      .then(response => {
        expect(response.body.usuario.tipo).toBe('ADMIN');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE CAMBIAR CONTRASEÑA
  // ========================================

  it("debe cambiar contraseña correctamente con password actual válido", (done) => {
    const cambioPassword = {
      passwordActual: 'Password123!@#',
      passwordNueva: 'NewPassword456!@#'
    };

    const respuestaMock = {
      mensaje: 'Contraseña actualizada exitosamente'
    };

    authService.cambiarPassword.mockReturnValue(
      Promise.resolve(respuestaMock)
    );

    request(app)
      .post('/auth/cambiar-password')
      .send(cambioPassword)
      .expect(200)
      .then(response => {
        expect(response.body.mensaje).toContain('exitosamente');
        expect(authService.cambiarPassword).toHaveBeenCalledWith(
          '507f1f77bcf86cd799439011',
          'Password123!@#',
          'NewPassword456!@#'
        );
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 401 si la contraseña actual es incorrecta", (done) => {
    const cambioPasswordIncorrecto = {
      passwordActual: 'PasswordIncorrecta',
      passwordNueva: 'NewPassword456!@#'
    };

    authService.cambiarPassword.mockReturnValue(
      Promise.reject(new UnauthorizedError('La contraseña actual es incorrecta'))
    );

    request(app)
      .post('/auth/cambiar-password')
      .send(cambioPasswordIncorrecto)
      .expect(401)
      .then(response => {
        expect(response.body.error).toContain('contraseña actual es incorrecta');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si la nueva contraseña es débil", (done) => {
    const passwordNuevaDebil = {
      passwordActual: 'Password123!@#',
      passwordNueva: '123'
    };

    authService.cambiarPassword.mockReturnValue(
      Promise.reject(new ValidationError('La nueva contraseña debe cumplir con los requisitos de seguridad'))
    );

    request(app)
      .post('/auth/cambiar-password')
      .send(passwordNuevaDebil)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('requisitos de seguridad');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si falta la contraseña actual", (done) => {
    const cambioIncompleto = {
      passwordNueva: 'NewPassword456!@#'
    };

    authService.cambiarPassword.mockReturnValue(
      Promise.reject(new ValidationError('Password actual y nueva son obligatorios'))
    );

    request(app)
      .post('/auth/cambiar-password')
      .send(cambioIncompleto)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('obligatorios');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si falta la contraseña nueva", (done) => {
    const cambioIncompleto = {
      passwordActual: 'Password123!@#'
    };

    authService.cambiarPassword.mockReturnValue(
      Promise.reject(new ValidationError('Password actual y nueva son obligatorios'))
    );

    request(app)
      .post('/auth/cambiar-password')
      .send(cambioIncompleto)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('obligatorios');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 400 si la nueva contraseña es igual a la actual", (done) => {
    const passwordIguales = {
      passwordActual: 'Password123!@#',
      passwordNueva: 'Password123!@#'
    };

    authService.cambiarPassword.mockReturnValue(
      Promise.reject(new ValidationError('La nueva contraseña debe ser diferente a la actual'))
    );

    request(app)
      .post('/auth/cambiar-password')
      .send(passwordIguales)
      .expect(400)
      .then(response => {
        expect(response.body.error).toContain('diferente a la actual');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE OBTENER PERFIL
  // ========================================

  it("debe obtener el perfil del usuario autenticado correctamente", (done) => {
    const usuarioMock = {
      id: '507f1f77bcf86cd799439011',
      nombre: 'Usuario Test',
      email: 'test@example.com',
      tipo: 'COMPRADOR'
    };

    authService.obtenerPerfilActualizado = jest.fn().mockResolvedValue(usuarioMock);

    request(app)
      .get('/auth/perfil')
      .expect(200)
      .then(response => {
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.usuario.id).toBe('507f1f77bcf86cd799439011');
        expect(response.body.usuario.nombre).toBe('Usuario Test');
        expect(response.body.usuario.email).toBe('test@example.com');
        expect(response.body.usuario).not.toHaveProperty('password');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE REFRESH TOKEN
  // ========================================

  it("debe refrescar el token correctamente y retornar 200", (done) => {
    const nuevoToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.nuevo.token';

    authService.generarToken = jest.fn().mockReturnValue(nuevoToken);

    request(app)
      .post('/auth/refresh')
      .expect(200)
      .then(response => {
        expect(response.body).toHaveProperty('token');
        expect(response.body.token).toBe(nuevoToken);
        expect(response.body).toHaveProperty('expiresIn');
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.usuario).toHaveProperty('id');
        expect(authService.generarToken).toHaveBeenCalledWith({
          _id: '507f1f77bcf86cd799439011',
          email: 'test@example.com',
          tipo: 'COMPRADOR',
          nombre: 'Usuario Test'
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 401 si el token ha expirado al refrescar", (done) => {
    authService.generarToken = jest.fn().mockImplementation(() => {
      throw new UnauthorizedError('Token expirado');
    });

    request(app)
      .post('/auth/refresh')
      .expect(401)
      .then(response => {
        expect(response.body.error).toContain('Token expirado');
        done();
      })
      .catch(err => done(err));
  });

  it("debe retornar 401 si el token es inválido al refrescar", (done) => {
    authService.generarToken = jest.fn().mockImplementation(() => {
      throw new UnauthorizedError('Token inválido');
    });

    request(app)
      .post('/auth/refresh')
      .expect(401)
      .then(response => {
        expect(response.body.error).toContain('Token inválido');
        done();
      })
      .catch(err => done(err));
  });

  // ========================================
  // TESTS DE SEGURIDAD ADICIONALES
  // ========================================

  it("debe manejar múltiples intentos de login fallidos", (done) => {
    const credencialesIncorrectas = {
      email: 'usuario@example.com',
      password: 'passwordIncorrecta'
    };

    authService.login.mockReturnValue(
      Promise.reject(new UnauthorizedError('Credenciales incorrectas'))
    );

    // Simular 3 intentos fallidos
    Promise.all([
      request(app).post('/auth/login').send(credencialesIncorrectas),
      request(app).post('/auth/login').send(credencialesIncorrectas),
      request(app).post('/auth/login').send(credencialesIncorrectas)
    ])
      .then(responses => {
        responses.forEach(response => {
          expect(response.status).toBe(401);
        });
        expect(authService.login).toHaveBeenCalledTimes(3);
        done();
      })
      .catch(err => done(err));
  });

  it("no debe exponer información del usuario en errores de login", (done) => {
    const credenciales = {
      email: 'noexiste@example.com',
      password: 'Password123!@#'
    };

    authService.login.mockReturnValue(
      Promise.reject(new UnauthorizedError('Credenciales incorrectas'))
    );

    request(app)
      .post('/auth/login')
      .send(credenciales)
      .expect(401)
      .then(response => {
        // El error no debe indicar si el usuario existe o no
        expect(response.body.error).not.toContain('no encontrado');
        expect(response.body.error).toBe('Credenciales incorrectas');
        done();
      })
      .catch(err => done(err));
  });

  it("debe validar formato de email en registro", (done) => {
    const emailsInvalidos = [
      'email-sin-arroba',
      'email@',
      '@dominio.com',
      'email@dominio',
      'email con espacios@dominio.com'
    ];

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('Formato de email inválido'))
    );

    const promesas = emailsInvalidos.map(email => {
      return request(app)
        .post('/auth/registro')
        .send({
          nombre: 'Test',
          email: email,
          password: 'Password123!@#',
          tipo: 'COMPRADOR'
        });
    });

    Promise.all(promesas)
      .then(responses => {
        responses.forEach(response => {
          expect(response.status).toBe(400);
        });
        done();
      })
      .catch(err => done(err));
  });

  it("debe rechazar contraseñas muy cortas", (done) => {
    const passwordsCortas = ['1', '12', '123', '1234', '12345'];

    authService.registrar.mockReturnValue(
      Promise.reject(new ValidationError('La contraseña debe tener al menos 6 caracteres'))
    );

    const promesas = passwordsCortas.map(password => {
      return request(app)
        .post('/auth/registro')
        .send({
          nombre: 'Test',
          email: 'test@example.com',
          password: password,
          tipo: 'COMPRADOR'
        });
    });

    Promise.all(promesas)
      .then(responses => {
        responses.forEach(response => {
          expect(response.status).toBe(400);
        });
        done();
      })
      .catch(err => done(err));
  });
});
