/*import { jest } from "@jest/globals";
import { UsuarioService } from "../../../main/services/usuarioService.js";
import {
  ApiError,
  ValidationError,
  BusinessError,
  NotFoundError
} from "../../../main/errors/ApiError.js";

const mockUsuariosRepo = {
  agregarUsuario: jest.fn(),
  findByPage: jest.fn(),
  contarTodos: jest.fn(),
  buscarUsuarioPorId: jest.fn(),
  eliminar: jest.fn()
};

describe("UsuarioService", () => {
  let usuarioService;

  beforeEach(() => {
    jest.clearAllMocks();
    usuarioService = new UsuarioService(mockUsuariosRepo);
  });

  describe("crear", () => {
    test("debería crear un usuario correctamente si los datos son válidos", async () => {
      const input = { nombre: "Juan", tipo: "COMPRADOR" };
      const usuarioMock = { id: 1, ...input };
      mockUsuariosRepo.agregarUsuario.mockReturnValue(usuarioMock);

      const resultado = await usuarioService.crear(input);

      expect(mockUsuariosRepo.agregarUsuario).toHaveBeenCalledWith(input);
      expect(resultado).toEqual(usuarioMock);
    });

    test("debería lanzar ValidationError si faltan datos obligatorios", async () => {
      const input = { nombre: "" };
      await expect(usuarioService.crear(input))
        .rejects.toBeInstanceOf(ValidationError);
    });

    test("debería lanzar BusinessError si el repositorio lanza excepción", async () => {
      const input = { nombre: "Ana", tipo: "VENDEDOR" };
      mockUsuariosRepo.agregarUsuario.mockImplementation(() => {
        throw new Error("DB fail");
      });
      await expect(usuarioService.crear(input))
        .rejects.toBeInstanceOf(BusinessError);
    });
  });

  describe("listar", () => {
    test("debería listar usuarios correctamente con paginación", async () => {
      const usuarios = [{ id: 1, nombre: "A" }, { id: 2, nombre: "B" }];
      mockUsuariosRepo.findByPage.mockReturnValue(usuarios);
      mockUsuariosRepo.contarTodos.mockReturnValue(2);

      const resultado = await usuarioService.listar(1, 10);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, null);
      expect(resultado.data).toEqual(usuarios);
      expect(resultado.total).toBe(2);
      expect(resultado.totalPaginas).toBe(1);
    });

    test("debería corregir página y límite inválidos", async () => {
      mockUsuariosRepo.findByPage.mockReturnValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar(-5, 200);

      expect(resultado.pagina).toBe(1);
      expect(resultado.porPagina).toBe(100);
    });
  });


  describe("obtenerPorId", () => {
    test("debería devolver el usuario si existe", async () => {
      const usuario = { id: 5, nombre: "Juan" };
      mockUsuariosRepo.buscarUsuarioPorId.mockResolvedValue(usuario);

      const resultado = await usuarioService.obtenerPorId(5);

      expect(mockUsuariosRepo.buscarUsuarioPorId).toHaveBeenCalledWith(5);
      expect(resultado).toEqual(usuario);
    });

    test("debería lanzar NotFoundError si el usuario no existe", async () => {
      mockUsuariosRepo.buscarUsuarioPorId.mockReturnValue(null);

      await expect(usuarioService.obtenerPorId(99))
        .rejects.toBeInstanceOf(NotFoundError);
    });
  });

  describe("eliminar", () => {
    test("debería eliminar el usuario si existe", async () => {
      mockUsuariosRepo.eliminar.mockResolvedValue(true);

      const resultado = await usuarioService.eliminar(1);

      expect(mockUsuariosRepo.eliminar).toHaveBeenCalledWith(1);
      expect(resultado).toBe(true);
    });

    test("debería lanzar NotFoundError si el usuario no existe", async () => {
      mockUsuariosRepo.eliminar.mockReturnValue(null);

  });
});
*/

import { jest } from "@jest/globals";
import { UsuarioService } from "../../../main/services/usuarioService.js";
import {
  ValidationError,
  NotFoundError
} from "../../../main/errors/ApiError.js";

// Mock del repositorio
jest.mock("../../../main/repository/usuarioRepository.js", () => ({
  default: {}
}));

describe("UsuarioService", () => {
  let usuarioService;
  let mockUsuariosRepo;

  beforeEach(() => {
    jest.clearAllMocks();

    mockUsuariosRepo = {
      agregarUsuario: jest.fn(),
      findByPage: jest.fn(),
      contarTodos: jest.fn(),
      buscarUsuarioPorId: jest.fn(),
      eliminar: jest.fn()
    };

    usuarioService = new UsuarioService(mockUsuariosRepo);
  });

  describe("constructor", () => {
    it("debe crear el servicio con la instancia del repositorio", () => {
      expect(usuarioService.repository).toBe(mockUsuariosRepo);
    });
  });

  describe("crear", () => {
    it("debe crear un usuario con datos válidos", async () => {
      const input = { nombre: "Juan Pérez", tipo: "COMPRADOR", email: "juan@test.com" };
      const usuarioMock = { id: 1, ...input };
      mockUsuariosRepo.agregarUsuario.mockResolvedValue(usuarioMock);

      const resultado = await usuarioService.crear(input);

      expect(mockUsuariosRepo.agregarUsuario).toHaveBeenCalledWith(input);
      expect(resultado).toEqual(usuarioMock);
    });

    it("debe crear un usuario vendedor", async () => {
      const input = { nombre: "María Vendedora", tipo: "VENDEDOR", email: "maria@test.com" };
      const usuarioMock = { id: 2, ...input };
      mockUsuariosRepo.agregarUsuario.mockResolvedValue(usuarioMock);

      const resultado = await usuarioService.crear(input);

      expect(resultado).toEqual(usuarioMock);
    });

    it("debe crear un usuario administrador", async () => {
      const input = { nombre: "Admin", tipo: "ADMIN", email: "admin@test.com" };
      const usuarioMock = { id: 3, ...input };
      mockUsuariosRepo.agregarUsuario.mockResolvedValue(usuarioMock);

      const resultado = await usuarioService.crear(input);

      expect(resultado).toEqual(usuarioMock);
    });

    it("debe tirar ValidationError cuando falta el nombre", async () => {
      const input = { tipo: "COMPRADOR", email: "test@test.com" };

      await expect(usuarioService.crear(input))
        .rejects.toThrow(ValidationError);
      await expect(usuarioService.crear(input))
        .rejects.toThrow("Datos de usuario incompletos");
    });

    it("debe tirar ValidationError cuando nombre es cadena vacía", async () => {
      const input = { nombre: "", tipo: "COMPRADOR" };

      await expect(usuarioService.crear(input))
        .rejects.toThrow(ValidationError);
    });

    it("debe tirar ValidationError cuando falta el tipo", async () => {
      const input = { nombre: "Juan", email: "juan@test.com" };

      await expect(usuarioService.crear(input))
        .rejects.toThrow(ValidationError);
      await expect(usuarioService.crear(input))
        .rejects.toThrow("Datos de usuario incompletos");
    });

    it("debe tirar ValidationError cuando tipo es cadena vacía", async () => {
      const input = { nombre: "Juan", tipo: "" };

      await expect(usuarioService.crear(input))
        .rejects.toThrow(ValidationError);
    });

    it("debe tirar ValidationError cuando faltan nombre y tipo", async () => {
      const input = { email: "test@test.com" };

      await expect(usuarioService.crear(input))
        .rejects.toThrow(ValidationError);
    });

    it("debe manejar errores del repositorio", async () => {
      const input = { nombre: "Juan", tipo: "COMPRADOR" };
      const dbError = new Error("Database connection failed");
      mockUsuariosRepo.agregarUsuario.mockRejectedValue(dbError);

      await expect(usuarioService.crear(input))
        .rejects.toThrow("Database connection failed");
    });

    it("debe preservar todos los campos de entrada", async () => {
      const input = {
        nombre: "Carlos",
        tipo: "VENDEDOR",
        email: "carlos@test.com",
        telefono: "123456789",
        direccion: "Calle 123"
      };
      mockUsuariosRepo.agregarUsuario.mockResolvedValue({ id: 10, ...input });

      const resultado = await usuarioService.crear(input);

      expect(mockUsuariosRepo.agregarUsuario).toHaveBeenCalledWith(input);
      expect(resultado.telefono).toBe("123456789");
      expect(resultado.direccion).toBe("Calle 123");
    });
  });

  describe("listar", () => {
    it("debe listar usuarios con paginación", async () => {
      const usuarios = [
        { id: 1, nombre: "Usuario A", tipo: "COMPRADOR" },
        { id: 2, nombre: "Usuario B", tipo: "VENDEDOR" }
      ];
      mockUsuariosRepo.findByPage.mockResolvedValue(usuarios);
      mockUsuariosRepo.contarTodos.mockResolvedValue(2);

      const resultado = await usuarioService.listar(1, 10);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, null);
      expect(mockUsuariosRepo.contarTodos).toHaveBeenCalledWith({});
      expect(resultado.data).toEqual(usuarios);
      expect(resultado.pagina).toBe(1);
      expect(resultado.porPagina).toBe(10);
      expect(resultado.total).toBe(2);
      expect(resultado.totalPaginas).toBe(1);
    });

    it("debe calcular correctamente el total de páginas", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(25);

      const resultado = await usuarioService.listar(1, 10);

      expect(resultado.totalPaginas).toBe(3);
    });

    it("debe manejar división exacta de páginas", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(20);

      const resultado = await usuarioService.listar(1, 10);

      expect(resultado.totalPaginas).toBe(2);
    });

    it("debe normalizar página negativa a 1", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar(-5, 10);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, null);
      expect(resultado.pagina).toBe(1);
    });

    it("debe normalizar página cero a 1", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar(0, 10);

      expect(resultado.pagina).toBe(1);
    });

    it("debe limitar el límite a 100", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar(1, 500);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 100, {}, null);
      expect(resultado.porPagina).toBe(100);
    });

    it("debe normalizar límite cero a 1", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar(1, 0);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 1, {}, null);
      expect(resultado.porPagina).toBe(1);
    });

    it("debe normalizar límite negativo a 1", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar(1, -10);

      expect(resultado.porPagina).toBe(1);
    });

    it("debe manejar el parámetro filtros", async () => {
      const filtros = { tipo: "VENDEDOR", activo: true };
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      await usuarioService.listar(1, 10, filtros);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, filtros, null);
      expect(mockUsuariosRepo.contarTodos).toHaveBeenCalledWith(filtros);
    });

    it("debe manejar el parámetro orden", async () => {
      const orden = { campo: "nombre", direccion: "asc" };
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      await usuarioService.listar(1, 10, {}, orden);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, orden);
    });

    it("debe manejar filtros y orden juntos", async () => {
      const filtros = { tipo: "COMPRADOR" };
      const orden = { campo: "nombre", direccion: "desc" };
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      await usuarioService.listar(1, 10, filtros, orden);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, filtros, orden);
      expect(mockUsuariosRepo.contarTodos).toHaveBeenCalledWith(filtros);
    });

    it("debe retornar datos vacíos cuando no se encuentran usuarios", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar(1, 10);

      expect(resultado.data).toEqual([]);
      expect(resultado.total).toBe(0);
      expect(resultado.totalPaginas).toBe(0);
    });

    it("debe manejar parámetros de página y límite como cadenas", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await usuarioService.listar("2", "20");

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(2, 20, {}, null);
      expect(resultado.pagina).toBe(2);
      expect(resultado.porPagina).toBe(20);
    });

    it("debe manejar errores del repositorio", async () => {
      const dbError = new Error("Database query failed");
      mockUsuariosRepo.findByPage.mockRejectedValue(dbError);

      await expect(usuarioService.listar(1, 10))
        .rejects.toThrow("Database query failed");
    });
  });

  describe("obtenerPorId", () => {
    it("debe retornar usuario cuando existe", async () => {
      const usuario = { id: 5, nombre: "Juan Pérez", tipo: "COMPRADOR" };
      mockUsuariosRepo.buscarUsuarioPorId.mockResolvedValue(usuario);

      const resultado = await usuarioService.obtenerPorId(5);

      expect(mockUsuariosRepo.buscarUsuarioPorId).toHaveBeenCalledWith(5);
      expect(resultado).toEqual(usuario);
    });

    it("debe retornar usuario vendedor", async () => {
      const usuario = { id: 10, nombre: "María", tipo: "VENDEDOR" };
      mockUsuariosRepo.buscarUsuarioPorId.mockResolvedValue(usuario);

      const resultado = await usuarioService.obtenerPorId(10);

      expect(resultado.tipo).toBe("VENDEDOR");
    });

    it("debe retornar usuario admin", async () => {
      const usuario = { id: 1, nombre: "Admin", tipo: "ADMIN" };
      mockUsuariosRepo.buscarUsuarioPorId.mockResolvedValue(usuario);

      const resultado = await usuarioService.obtenerPorId(1);

      expect(resultado.tipo).toBe("ADMIN");
    });

    it("debe lanzar NotFoundError cuando el usuario no existe", async () => {
      mockUsuariosRepo.buscarUsuarioPorId.mockResolvedValue(null);

      await expect(usuarioService.obtenerPorId(99))
        .rejects.toThrow(NotFoundError);
      await expect(usuarioService.obtenerPorId(99))
        .rejects.toThrow("Usuario no encontrado");
    });

    it("debe lanzar NotFoundError cuando el repositorio retorna undefined", async () => {
      mockUsuariosRepo.buscarUsuarioPorId.mockResolvedValue(undefined);

      await expect(usuarioService.obtenerPorId(999))
        .rejects.toThrow(NotFoundError);
    });

    it("debe manejar parámetro id como cadena", async () => {
      const usuario = { id: "123", nombre: "Test" };
      mockUsuariosRepo.buscarUsuarioPorId.mockResolvedValue(usuario);

      const resultado = await usuarioService.obtenerPorId("123");

      expect(mockUsuariosRepo.buscarUsuarioPorId).toHaveBeenCalledWith("123");
      expect(resultado).toEqual(usuario);
    });

    it("debe manejar errores del repositorio", async () => {
      const dbError = new Error("Database connection lost");
      mockUsuariosRepo.buscarUsuarioPorId.mockRejectedValue(dbError);

      await expect(usuarioService.obtenerPorId(5))
        .rejects.toThrow("Database connection lost");
    });
  });

  describe("eliminar", () => {
    it("debe eliminar usuario cuando existe", async () => {
      const usuarioEliminado = { id: 1, nombre: "Juan", tipo: "COMPRADOR" };
      mockUsuariosRepo.eliminar.mockResolvedValue(usuarioEliminado);

      const resultado = await usuarioService.eliminar(1);

      expect(mockUsuariosRepo.eliminar).toHaveBeenCalledWith(1);
      expect(resultado).toEqual(usuarioEliminado);
    });

    it("debe eliminar usuario vendedor", async () => {
      const vendedor = { id: 5, nombre: "María", tipo: "VENDEDOR" };
      mockUsuariosRepo.eliminar.mockResolvedValue(vendedor);

      const resultado = await usuarioService.eliminar(5);

      expect(resultado.tipo).toBe("VENDEDOR");
    });

    it("debe tirar NotFoundError cuando el usuario no existe", async () => {
      mockUsuariosRepo.eliminar.mockResolvedValue(null);

      await expect(usuarioService.eliminar(77))
        .rejects.toThrow(NotFoundError);
      await expect(usuarioService.eliminar(77))
        .rejects.toThrow("Usuario no encontrado");
    });

    it("debe tirar NotFoundError cuando el repositorio retorna undefined", async () => {
      mockUsuariosRepo.eliminar.mockResolvedValue(undefined);

      await expect(usuarioService.eliminar(999))
        .rejects.toThrow(NotFoundError);
    });

    it("debe tirar NotFoundError cuando el repositorio retorna false", async () => {
      mockUsuariosRepo.eliminar.mockResolvedValue(false);

      await expect(usuarioService.eliminar(123))
        .rejects.toThrow(NotFoundError);
    });

    it("debe manejar parámetro id como cadena", async () => {
      const usuario = { id: "456", nombre: "Test" };
      mockUsuariosRepo.eliminar.mockResolvedValue(usuario);

      const resultado = await usuarioService.eliminar("456");

      expect(mockUsuariosRepo.eliminar).toHaveBeenCalledWith("456");
      expect(resultado).toEqual(usuario);
    });

    it("debe manejar errores del repositorio", async () => {
      const dbError = new Error("Cannot delete user");
      mockUsuariosRepo.eliminar.mockRejectedValue(dbError);

      await expect(usuarioService.eliminar(1))
        .rejects.toThrow("Cannot delete user");
    });
  });

  describe("escenarios de integración", () => {
    it("debe manejar operaciones concurrentes correctamente", async () => {
      const usuario1 = { nombre: "User1", tipo: "COMPRADOR" };
      const usuario2 = { nombre: "User2", tipo: "VENDEDOR" };

      mockUsuariosRepo.agregarUsuario
        .mockResolvedValueOnce({ id: 1, ...usuario1 })
        .mockResolvedValueOnce({ id: 2, ...usuario2 });

      const [result1, result2] = await Promise.all([
        usuarioService.crear(usuario1),
        usuarioService.crear(usuario2)
      ]);

      expect(result1.id).toBe(1);
      expect(result2.id).toBe(2);
    });

    it("debe manejar operaciones de creación y listado juntas", async () => {
      const newUser = { nombre: "New User", tipo: "COMPRADOR" };
      mockUsuariosRepo.agregarUsuario.mockResolvedValue({ id: 100, ...newUser });
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const [createResult, listResult] = await Promise.all([
        usuarioService.crear(newUser),
        usuarioService.listar(1, 10)
      ]);

      expect(createResult.id).toBe(100);
      expect(listResult.data).toEqual([]);
    });

    it("debe manejar múltiples llamadas a listar con diferentes filtros", async () => {
      mockUsuariosRepo.findByPage.mockResolvedValue([]);
      mockUsuariosRepo.contarTodos.mockResolvedValue(0);

      const [compradores, vendedores] = await Promise.all([
        usuarioService.listar(1, 10, { tipo: "COMPRADOR" }),
        usuarioService.listar(1, 10, { tipo: "VENDEDOR" })
      ]);

      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, { tipo: "COMPRADOR" }, null);
      expect(mockUsuariosRepo.findByPage).toHaveBeenCalledWith(1, 10, { tipo: "VENDEDOR" }, null);
    });
  });
});

