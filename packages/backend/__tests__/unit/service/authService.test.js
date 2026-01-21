import { jest } from "@jest/globals";
import { AuthService } from "../../../main/services/authService.js";
import { ValidationError, UnauthorizedError } from "../../../main/errors/ApiError.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Mock del repositorio
jest.mock("../../../main/repository/usuarioRepository.js", () => ({
  default: {}
}));

describe("AuthService", () => {
  let authService;
  let mockRepository;
  let bcryptHashSpy;
  let bcryptCompareSpy;
  let jwtSignSpy;
  let jwtVerifySpy;

  beforeEach(() => {
    jest.clearAllMocks();

    // Crear spies para bcrypt y jwt
    bcryptHashSpy = jest.spyOn(bcrypt, 'hash');
    bcryptCompareSpy = jest.spyOn(bcrypt, 'compare');
    jwtSignSpy = jest.spyOn(jwt, 'sign');
    jwtVerifySpy = jest.spyOn(jwt, 'verify');

    mockRepository = {
      buscarUsuarioPorEmail: jest.fn(),
      buscarUsuarioPorEmailConPassword: jest.fn(),
      agregarUsuario: jest.fn(),
      buscarUsuarioPorIdConPassword: jest.fn(),
      actualizarPassword: jest.fn()
    };

    authService = new AuthService(mockRepository);
  });

  afterEach(() => {
    // Restaurar spies
    bcryptHashSpy.mockRestore();
    bcryptCompareSpy.mockRestore();
    jwtSignSpy.mockRestore();
    jwtVerifySpy.mockRestore();
  });

  describe("constructor", () => {
    it("debería crear el servicio con el repositorio", () => {
      expect(authService.repository).toBe(mockRepository);
    });
  });

  describe("validarFuerzaPassword", () => {
    it("debería validar contraseña válida", () => {
      const password = "Pass123!";
      expect(() => authService.validarFuerzaPassword(password)).not.toThrow();
      expect(authService.validarFuerzaPassword(password)).toBe(true);
    });

    it("debería tirar error cuando la contraseña es null", () => {
      expect(() => authService.validarFuerzaPassword(null))
        .toThrow(ValidationError);
      expect(() => authService.validarFuerzaPassword(null))
        .toThrow("La contraseña debe tener al menos 6 caracteres");
    });

    it("debería tirar error cuando la contraseña es undefined", () => {
      expect(() => authService.validarFuerzaPassword(undefined))
        .toThrow(ValidationError);
    });

    it("debería tirar error cuando la contraseña tiene menos de 6 caracteres", () => {
      expect(() => authService.validarFuerzaPassword("Pa1!"))
        .toThrow(ValidationError);
      expect(() => authService.validarFuerzaPassword("Pa1!"))
        .toThrow("La contraseña debe tener al menos 6 caracteres");
    });

    it("debería tirar error cuando falta mayúscula", () => {
      expect(() => authService.validarFuerzaPassword("pass123!"))
        .toThrow(ValidationError);
      expect(() => authService.validarFuerzaPassword("pass123!"))
        .toThrow("La contraseña debe contener al menos una letra mayúscula");
    });

    it("debería tirar error cuando falta minúscula", () => {
      expect(() => authService.validarFuerzaPassword("PASS123!"))
        .toThrow(ValidationError);
      expect(() => authService.validarFuerzaPassword("PASS123!"))
        .toThrow("La contraseña debe contener al menos una letra minúscula");
    });

    it("debería tirar error cuando falta número", () => {
      expect(() => authService.validarFuerzaPassword("Password!"))
        .toThrow(ValidationError);
      expect(() => authService.validarFuerzaPassword("Password!"))
        .toThrow("La contraseña debe contener al menos un número");
    });

    it("debería tirar error cuando falta símbolo", () => {
      expect(() => authService.validarFuerzaPassword("Pass1234"))
        .toThrow(ValidationError);
      expect(() => authService.validarFuerzaPassword("Pass1234"))
        .toThrow("La contraseña debe contener al menos un símbolo");
    });

    it("debería aceptar diferentes símbolos válidos", () => {
      const simbolos = ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "_", "+", "-", "=", "[", "]", "{", "}", ";", "'", ":", '"', "\\", "|", ",", ".", "<", ">", "/", "?"];
      
      simbolos.forEach(simbolo => {
        const password = `Pass123${simbolo}`;
        expect(() => authService.validarFuerzaPassword(password)).not.toThrow();
      });
    });

    it("debería validar contraseña con exactamente 6 caracteres", () => {
      const password = "Pa123!";
      expect(() => authService.validarFuerzaPassword(password)).not.toThrow();
    });

    it("debería validar contraseña larga", () => {
      const password = "MyVerySecurePassword123!@#";
      expect(() => authService.validarFuerzaPassword(password)).not.toThrow();
    });
  });

  describe("registrar", () => {
    const usuarioValido = {
      nombre: "Juan Pérez",
      email: "juan@example.com",
      password: "Pass123!",
      telefono: "1234567890",
      tipo: "COMPRADOR"
    };

    it("debería registrar usuario con datos válidos", async () => {
      const nuevoUsuario = {
        _id: "user123",
        nombre: usuarioValido.nombre,
        email: usuarioValido.email,
        telefono: usuarioValido.telefono,
        tipo: usuarioValido.tipo,
        fechaAlta: new Date()
      };

      mockRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
      mockRepository.agregarUsuario.mockResolvedValue(nuevoUsuario);

      const resultado = await authService.registrar(usuarioValido);

      expect(mockRepository.buscarUsuarioPorEmail).toHaveBeenCalledWith(usuarioValido.email);
      expect(bcryptHashSpy).toHaveBeenCalledWith(usuarioValido.password, 10);
      expect(mockRepository.agregarUsuario).toHaveBeenCalledWith(
        expect.objectContaining({
          nombre: usuarioValido.nombre,
          email: usuarioValido.email,
          telefono: usuarioValido.telefono,
          tipo: usuarioValido.tipo
        })
      );
      expect(jwtSignSpy).toHaveBeenCalled();
      expect(resultado.usuario.id).toBe("user123");
      expect(resultado.usuario.nombre).toBe(usuarioValido.nombre);
      expect(resultado.usuario.email).toBe(usuarioValido.email);
      expect(resultado.token).toBeDefined();
      expect(resultado.expiresIn).toBeDefined();
      expect(resultado.usuario.password).toBeUndefined();
    });

    it("debería tirar ValidationError cuando falta nombre", async () => {
      const datosInvalidos = { ...usuarioValido, nombre: null };

      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow(ValidationError);
      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow("Datos incompletos");
    });

    it("debería tirar ValidationError cuando falta email", async () => {
      const datosInvalidos = { ...usuarioValido, email: null };

      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando falta password", async () => {
      const datosInvalidos = { ...usuarioValido, password: null };

      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando falta tipo", async () => {
      const datosInvalidos = { ...usuarioValido, tipo: null };

      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando la contraseña es débil", async () => {
      const datosInvalidos = { ...usuarioValido, password: "123" };

      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando el tipo es inválido", async () => {
      const datosInvalidos = { ...usuarioValido, tipo: "INVALIDO" };

      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow(ValidationError);
      await expect(authService.registrar(datosInvalidos))
        .rejects.toThrow("Tipo de usuario inválido");
    });

    it("debería aceptar tipo COMPRADOR", async () => {
      mockRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
      // bcrypt.hash will work normally
      mockRepository.agregarUsuario.mockResolvedValue({ _id: "1", ...usuarioValido });
      // jwt.sign will work normally

      const datos = { ...usuarioValido, tipo: "COMPRADOR" };
      await expect(authService.registrar(datos)).resolves.toBeDefined();
    });

    it("debería aceptar tipo VENDEDOR", async () => {
      mockRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
      // bcrypt.hash will work normally
      mockRepository.agregarUsuario.mockResolvedValue({ _id: "1", ...usuarioValido });
      // jwt.sign will work normally

      const datos = { ...usuarioValido, tipo: "VENDEDOR" };
      await expect(authService.registrar(datos)).resolves.toBeDefined();
    });

    it("debería aceptar tipo ADMIN", async () => {
      mockRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
      // bcrypt.hash will work normally
      mockRepository.agregarUsuario.mockResolvedValue({ _id: "1", ...usuarioValido });
      // jwt.sign will work normally

      const datos = { ...usuarioValido, tipo: "ADMIN" };
      await expect(authService.registrar(datos)).resolves.toBeDefined();
    });

    it("debería tirar ValidationError cuando el email ya existe", async () => {
      mockRepository.buscarUsuarioPorEmail.mockResolvedValue({ email: usuarioValido.email });

      await expect(authService.registrar(usuarioValido))
        .rejects.toThrow(ValidationError);
      await expect(authService.registrar(usuarioValido))
        .rejects.toThrow("El email ya está registrado");
    });

    it("debería generar token JWT con la información del usuario", async () => {
      const nuevoUsuario = {
        _id: "user123",
        nombre: usuarioValido.nombre,
        email: usuarioValido.email,
        tipo: usuarioValido.tipo,
        telefono: usuarioValido.telefono,
        fechaAlta: new Date()
      };

      mockRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
      // bcrypt.hash will work normally
      mockRepository.agregarUsuario.mockResolvedValue(nuevoUsuario);
      // jwt.sign will work normally

      await authService.registrar(usuarioValido);

      expect(jwt.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "user123",
          email: usuarioValido.email,
          tipo: usuarioValido.tipo,
          nombre: usuarioValido.nombre
        }),
        expect.any(String),
        expect.objectContaining({ expiresIn: expect.any(String) })
      );
    });

    it("debería no incluir password en la respuesta", async () => {
      mockRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
      // bcrypt.hash will work normally
      mockRepository.agregarUsuario.mockResolvedValue({
        _id: "1",
        ...usuarioValido,
        password: "hash"
      });
      // jwt.sign will work normally

      const resultado = await authService.registrar(usuarioValido);

      expect(resultado.usuario.password).toBeUndefined();
      expect(resultado.usuario.id).toBeDefined();
    });
  });

  describe("login", () => {
    const credenciales = {
      email: "juan@example.com",
      password: "Pass123!"
    };

    it("debería hacer login exitoso con credenciales válidas", async () => {
      // Hashear la password primero
      const passwordHash = await bcrypt.hash(credenciales.password, 10);
      
      const usuarioMock = {
        _id: "user123",
        nombre: "Juan Pérez",
        email: credenciales.email,
        password: passwordHash,
        telefono: "1234567890",
        tipo: "COMPRADOR",
        fechaAlta: new Date()
      };

      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue(usuarioMock);

      const resultado = await authService.login(credenciales);

      expect(mockRepository.buscarUsuarioPorEmailConPassword).toHaveBeenCalledWith(credenciales.email);
      expect(bcryptCompareSpy).toHaveBeenCalledWith(credenciales.password, usuarioMock.password);
      expect(resultado.usuario.id).toBe("user123");
      expect(resultado.usuario.email).toBe(credenciales.email);
      expect(resultado.token).toBeDefined();
      expect(resultado.usuario.password).toBeUndefined();
    });

    it("debería tirar ValidationError cuando falta email", async () => {
      await expect(authService.login({ password: "Pass123!" }))
        .rejects.toThrow(ValidationError);
      await expect(authService.login({ password: "Pass123!" }))
        .rejects.toThrow("Email y contraseña son requeridos");
    });

    it("debería tirar ValidationError cuando falta password", async () => {
      await expect(authService.login({ email: "juan@example.com" }))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando faltan ambos", async () => {
      await expect(authService.login({}))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar UnauthorizedError cuando el usuario no existe", async () => {
      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue(null);

      await expect(authService.login(credenciales))
        .rejects.toThrow(UnauthorizedError);
      await expect(authService.login(credenciales))
        .rejects.toThrow("Credenciales inválidas");
    });

    it("debería tirar UnauthorizedError cuando la contraseña es incorrecta", async () => {
      const wrongPasswordHash = await bcrypt.hash("WrongPass123!", 10);
      const usuarioConPasswordIncorrecta = {
        _id: "user123",
        nombre: "Juan Pérez",
        email: "juan@example.com",
        password: wrongPasswordHash,
        telefono: "1234567890",
        tipo: "COMPRADOR",
        fechaAlta: new Date()
      };
      
      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue(usuarioConPasswordIncorrecta);

      await expect(authService.login({ email: "juan@example.com", password: "Pass123!" }))
        .rejects.toThrow(UnauthorizedError);
      await expect(authService.login({ email: "juan@example.com", password: "Pass123!" }))
        .rejects.toThrow("Credenciales inválidas");
    });

    it("debería generar token JWT con información del usuario", async () => {
      const passwordHash = await bcrypt.hash("Pass123!", 10);
      const usuario = {
        _id: "user123",
        nombre: "Juan Pérez",
        email: "juan@example.com",
        password: passwordHash,
        telefono: "1234567890",
        tipo: "COMPRADOR",
        fechaAlta: new Date()
      };
      
      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue(usuario);

      await authService.login({ email: "juan@example.com", password: "Pass123!" });

      expect(jwtSignSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "user123",
          email: usuario.email,
          tipo: usuario.tipo,
          nombre: usuario.nombre
        }),
        expect.any(String),
        expect.objectContaining({ expiresIn: expect.any(String) })
      );
    });

    it("debería retornar expiresIn en la respuesta", async () => {
      const passwordHash = await bcrypt.hash("Pass123!", 10);
      const usuario = {
        _id: "user123",
        nombre: "Juan Pérez",
        email: "juan@example.com",
        password: passwordHash,
        telefono: "1234567890",
        tipo: "COMPRADOR",
        fechaAlta: new Date()
      };
      
      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue(usuario);

      const resultado = await authService.login({ email: "juan@example.com", password: "Pass123!" });

      expect(resultado.expiresIn).toBeDefined();
    });

    it("debería no incluir password en la respuesta", async () => {
      const passwordHash = await bcrypt.hash("Pass123!", 10);
      const usuario = {
        _id: "user123",
        nombre: "Juan Pérez",
        email: "juan@example.com",
        password: passwordHash,
        telefono: "1234567890",
        tipo: "COMPRADOR",
        fechaAlta: new Date()
      };
      
      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue(usuario);

      const resultado = await authService.login({ email: "juan@example.com", password: "Pass123!" });

      expect(resultado.usuario.password).toBeUndefined();
    });
  });

  describe("generarToken", () => {
    it("debería generar token con usuario que tiene _id", () => {
      const usuario = {
        _id: "user123",
        email: "juan@example.com",
        tipo: "COMPRADOR",
        nombre: "Juan Pérez"
      };

      const resultado = authService.generarToken(usuario);

      expect(jwtSignSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "user123",
          email: usuario.email,
          tipo: usuario.tipo,
          nombre: usuario.nombre
        }),
        expect.any(String),
        expect.objectContaining({ expiresIn: expect.any(String) })
      );
      expect(resultado).toBeDefined();
      expect(typeof resultado).toBe('string');
    });

    it("debería generar token con usuario que tiene id simple", () => {
      const usuario = {
        id: "user456",
        email: "maria@example.com",
        tipo: "VENDEDOR",
        nombre: "María García"
      };

      const resultado = authService.generarToken(usuario);

      expect(jwtSignSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "user456",
          email: usuario.email,
          tipo: usuario.tipo,
          nombre: usuario.nombre
        }),
        expect.any(String),
        expect.any(Object)
      );
      expect(resultado).toBeDefined();
      expect(typeof resultado).toBe('string');
    });

    it("debería convertir _id a string", () => {
      const usuario = {
        _id: { toString: () => "objectid123" },
        email: "test@example.com",
        tipo: "ADMIN",
        nombre: "Admin"
      };

      authService.generarToken(usuario);

      expect(jwtSignSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          id: "objectid123"
        }),
        expect.any(String),
        expect.any(Object)
      );
    });
  });

  describe("verificarToken", () => {
    it("debería verificar token válido", () => {
      // Generar un token real primero
      const usuario = {
        _id: "user123",
        email: "juan@example.com",
        tipo: "COMPRADOR",
        nombre: "Juan Pérez"
      };
      const token = authService.generarToken(usuario);

      const resultado = authService.verificarToken(token);

      expect(jwtVerifySpy).toHaveBeenCalledWith(token, expect.any(String));
      expect(resultado.id).toBe("user123");
      expect(resultado.email).toBe(usuario.email);
      expect(resultado.tipo).toBe(usuario.tipo);
      expect(resultado.nombre).toBe(usuario.nombre);
    });

    it("debería tirar UnauthorizedError cuando el token es inválido", () => {
      const token = "invalid.token";

      jwt.verify.mockImplementation(() => {
        throw new Error("invalid token");
      });

      expect(() => authService.verificarToken(token))
        .toThrow(UnauthorizedError);
      expect(() => authService.verificarToken(token))
        .toThrow("Token inválido o expirado");
    });

    it("debería tirar UnauthorizedError cuando el token está expirado", () => {
      const token = "expired.token";

      jwt.verify.mockImplementation(() => {
        throw new Error("jwt expired");
      });

      expect(() => authService.verificarToken(token))
        .toThrow(UnauthorizedError);
    });

    it("debería tirar UnauthorizedError para cualquier error de verificación", () => {
      const token = "malformed.token";

      jwt.verify.mockImplementation(() => {
        throw new Error("jwt malformed");
      });

      expect(() => authService.verificarToken(token))
        .toThrow(UnauthorizedError);
    });
  });

  describe("cambiarPassword", () => {
    const usuarioId = "user123";
    const passwordActual = "Pass123!";
    const passwordNueva = "NewPass456@";

    const usuarioMock = {
      _id: usuarioId,
      email: "juan@example.com",
      password: "hashedOldPassword",
      nombre: "Juan Pérez"
    };

    it("debería cambiar contraseña exitosamente", async () => {
      // Hashear la password actual primero
      const passwordActualHash = await bcrypt.hash(passwordActual, 10);
      const usuarioConPasswordHasheada = {
        _id: usuarioId,
        email: "juan@example.com",
        password: passwordActualHash,
        nombre: "Juan Pérez"
      };

      mockRepository.buscarUsuarioPorIdConPassword.mockResolvedValue(usuarioConPasswordHasheada);
      mockRepository.actualizarPassword.mockResolvedValue(true);

      const resultado = await authService.cambiarPassword(usuarioId, passwordActual, passwordNueva);

      expect(mockRepository.buscarUsuarioPorIdConPassword).toHaveBeenCalledWith(usuarioId);
      expect(bcryptCompareSpy).toHaveBeenCalledWith(passwordActual, usuarioConPasswordHasheada.password);
      expect(bcryptHashSpy).toHaveBeenCalledWith(passwordNueva, 10);
      expect(mockRepository.actualizarPassword).toHaveBeenCalled();
      expect(resultado.mensaje).toBe("Contraseña actualizada exitosamente");
    });

    it("debería tirar ValidationError cuando falta passwordActual", async () => {
      await expect(authService.cambiarPassword(usuarioId, null, passwordNueva))
        .rejects.toThrow(ValidationError);
      await expect(authService.cambiarPassword(usuarioId, null, passwordNueva))
        .rejects.toThrow("Contraseña actual y nueva son requeridas");
    });

    it("debería tirar ValidationError cuando falta passwordNueva", async () => {
      await expect(authService.cambiarPassword(usuarioId, passwordActual, null))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando faltan ambas contraseñas", async () => {
      await expect(authService.cambiarPassword(usuarioId, null, null))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando la nueva contraseña es débil", async () => {
      await expect(authService.cambiarPassword(usuarioId, passwordActual, "123"))
        .rejects.toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando el usuario no existe", async () => {
      mockRepository.buscarUsuarioPorIdConPassword.mockResolvedValue(null);

      await expect(authService.cambiarPassword(usuarioId, passwordActual, passwordNueva))
        .rejects.toThrow(ValidationError);
      await expect(authService.cambiarPassword(usuarioId, passwordActual, passwordNueva))
        .rejects.toThrow("Usuario no encontrado");
    });

    it("debería tirar UnauthorizedError cuando la contraseña actual es incorrecta", async () => {
      mockRepository.buscarUsuarioPorIdConPassword.mockResolvedValue(usuarioMock);
      // bcrypt.compare will work normally

      await expect(authService.cambiarPassword(usuarioId, passwordActual, passwordNueva))
        .rejects.toThrow(UnauthorizedError);
      await expect(authService.cambiarPassword(usuarioId, passwordActual, passwordNueva))
        .rejects.toThrow("Contraseña actual incorrecta");
    });

    it("debería validar la fuerza de la nueva contraseña", async () => {
      const passwordDebil = "abc";

      await expect(authService.cambiarPassword(usuarioId, passwordActual, passwordDebil))
        .rejects.toThrow(ValidationError);
    });

    it("debería hashear la nueva contraseña antes de guardar", async () => {
      // Hashear la password actual primero
      const passwordActualHash = await bcrypt.hash(passwordActual, 10);
      const usuarioConPasswordHasheada = {
        _id: usuarioId,
        email: "juan@example.com",
        password: passwordActualHash,
        nombre: "Juan Pérez"
      };

      mockRepository.buscarUsuarioPorIdConPassword.mockResolvedValue(usuarioConPasswordHasheada);
      mockRepository.actualizarPassword.mockResolvedValue(true);

      await authService.cambiarPassword(usuarioId, passwordActual, passwordNueva);

      expect(bcryptHashSpy).toHaveBeenCalledWith(passwordNueva, 10);
      expect(mockRepository.actualizarPassword).toHaveBeenCalled();
    });
  });

  describe("integration scenarios", () => {
    it("debería manejar flujo completo de registro y login", async () => {
      const usuario = {
        nombre: "Juan Pérez",
        email: "juan@example.com",
        password: "Pass123!",
        telefono: "1234567890",
        tipo: "COMPRADOR"
      };

      // Registro
      mockRepository.buscarUsuarioPorEmail.mockResolvedValue(null);
      mockRepository.agregarUsuario.mockResolvedValue({
        _id: "user123",
        ...usuario,
        fechaAlta: new Date()
      });

      const registroResult = await authService.registrar(usuario);

      expect(registroResult.usuario.id).toBe("user123");
      expect(registroResult.token).toBeDefined();
      expect(typeof registroResult.token).toBe("string");

      // Login - hashear la password para que compare funcione
      const passwordHash = await bcrypt.hash(usuario.password, 10);
      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue({
        _id: "user123",
        ...usuario,
        password: passwordHash,
        fechaAlta: new Date()
      });

      const loginResult = await authService.login({
        email: usuario.email,
        password: usuario.password
      });

      expect(loginResult.usuario.id).toBe("user123");
      expect(loginResult.token).toBeDefined();
      expect(typeof loginResult.token).toBe("string");
    });

    it("debería manejar flujo completo de login y cambio de contraseña", async () => {
      const credenciales = {
        email: "juan@example.com",
        password: "Pass123!"
      };

      // Login - hashear password para que compare funcione
      const passwordHash = await bcrypt.hash(credenciales.password, 10);
      const usuarioMock = {
        _id: "user123",
        email: credenciales.email,
        password: passwordHash,
        nombre: "Juan",
        tipo: "COMPRADOR",
        fechaAlta: new Date()
      };

      mockRepository.buscarUsuarioPorEmailConPassword.mockResolvedValue(usuarioMock);

      const loginResult = await authService.login(credenciales);

      expect(loginResult.usuario.id).toBe("user123");
      expect(loginResult.token).toBeDefined();

      // Cambiar contraseña
      mockRepository.buscarUsuarioPorIdConPassword.mockResolvedValue(usuarioMock);
      mockRepository.actualizarPassword.mockResolvedValue(true);

      const cambioResult = await authService.cambiarPassword(
        "user123",
        "Pass123!",
        "NewPass456@"
      );

      expect(cambioResult.mensaje).toBe("Contraseña actualizada exitosamente");
    });

    it("debería manejar múltiples intentos de registro con mismo email", async () => {
      const usuario = {
        nombre: "Juan Pérez",
        email: "juan@example.com",
        password: "Pass123!",
        telefono: "1234567890",
        tipo: "COMPRADOR"
      };

      // Primer registro exitoso
      mockRepository.buscarUsuarioPorEmail.mockResolvedValueOnce(null);
      // bcrypt.hash will work normally
      mockRepository.agregarUsuario.mockResolvedValue({
        _id: "user123",
        ...usuario,
        fechaAlta: new Date()
      });
      // jwt.sign will work normally

      await authService.registrar(usuario);

      // Segundo intento con mismo email
      mockRepository.buscarUsuarioPorEmail.mockResolvedValueOnce({ email: usuario.email });

      await expect(authService.registrar(usuario))
        .rejects.toThrow("El email ya está registrado");
    });
  });
});
