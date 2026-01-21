/*import { jest } from "@jest/globals";
import EstadoPedido from "../../../main/domain/EstadoPedido.js";
import Notificacion from "../../../main/domain/Notificacion.js";
import { NotificacionesService } from "../../../main/services/notificacionService.js";
import {
  ValidationError,
  PedidoNotFound
} from "../../../main/errors/ApiError.js";

// Mock de repositorio
const mockNotificacionesRepo = {
  agregarNotificacion: jest.fn(),
  listarNotificacionesPorUsuario: jest.fn(),
  eliminar: jest.fn(),
};

// Mock de Notificacion
jest.mock("../../../main/domain/Notificacion.js", () => {
  return jest.fn().mockImplementation((destinatario, mensaje, fecha) => ({
    destinatario,
    mensaje,
    fecha,
  }));
});

describe("NotificacionesService", () => {
  let notificacionesService;

  beforeEach(() => {
    jest.clearAllMocks();
    notificacionesService = new NotificacionesService(mockNotificacionesRepo);
  });

  describe("generarYGuardarParaPedido", () => {
    test("debería generar notificaciones para PENDIENTE", () => {
      const pedido = {
        estado: EstadoPedido.PENDIENTE,
        items: [{ obtenerVendedor: () => "v1", producto: { titulo: "Prod1" } }],
        comprador: { nombre: "User1" },
        total: 100,
        moneda: "USD",
        direccionEntrega: { calle: "C", altura: 1, ciudad: "City" }
      };

      notificacionesService.generarYGuardarParaPedido(pedido);
      expect(mockNotificacionesRepo.agregarNotificacion).toHaveBeenCalled();
    });

    test("debería generar notificación para ENVIADO al comprador", () => {
      const pedido = { estado: EstadoPedido.ENVIADO, id: 1, comprador: "user" };
      notificacionesService.generarYGuardarParaPedido(pedido);
      expect(mockNotificacionesRepo.agregarNotificacion).toHaveBeenCalled();
    });

    test("debería generar notificaciones para CANCELADO a vendedores", () => {
      const pedido = {
        estado: EstadoPedido.CANCELADO,
        id: 1,
        items: [{ obtenerVendedor: () => "v1" }],
        comprador: { nombre: "User1" }
      };
      notificacionesService.generarYGuardarParaPedido(pedido);
      expect(mockNotificacionesRepo.agregarNotificacion).toHaveBeenCalled();
    });
  });

  describe("listarPorUsuario", () => {
    test("debería listar notificaciones de un usuario", () => {
      const notis = [{}, {}];
      mockNotificacionesRepo.listarNotificacionesPorUsuario.mockResolvedValue(notis);
      const resultado = notificacionesService.listarPorUsuario(1);
      expect(resultado).toEqual(notis);
    });
  });

  describe("eliminar", () => {
    test("debería eliminar notificación por id", () => {
      notificacionesService.eliminar(5);
      expect(mockNotificacionesRepo.eliminar).toHaveBeenCalledWith(5);
    });
  });

  test("generarYGuardarParaPedido: debería lanzar PedidoNotFound si el pedido es null", async () => {
    await expect(notificacionesService.generarYGuardarParaPedido(null))
      .rejects.toBeInstanceOf(PedidoNotFound);
  });

  test("generarYGuardarParaPedido: debería lanzar ValidationError si falta estado", async () => {
    const pedido = { comprador: {}, items: [{}] }; 
    await expect(notificacionesService.generarYGuardarParaPedido(pedido))
      .rejects.toBeInstanceOf(ValidationError);
  });

  test("generarYGuardarParaPedido: debería lanzar ValidationError si falta comprador", async () => {
    const pedido = { estado: EstadoPedido.PENDIENTE, items: [{}] }; 
    await expect(notificacionesService.generarYGuardarParaPedido(pedido))
      .rejects.toBeInstanceOf(ValidationError);
  });

  test("generarYGuardarParaPedido: debería lanzar ValidationError si no hay items", async () => {
    const pedido = { estado: EstadoPedido.PENDIENTE, comprador: { nombre: "U" }, items: [] };
    await expect(notificacionesService.generarYGuardarParaPedido(pedido))
      .rejects.toBeInstanceOf(ValidationError);
  });

  test("generarYGuardarParaPedido: debería lanzar ValidationError si un item no tiene vendedor", async () => {
    const pedido = {
      estado: EstadoPedido.PENDIENTE,
      comprador: { nombre: "User" },
      items: [{ obtenerVendedor: () => null }],
      direccionEntrega: { calle: "C", altura: 1, ciudad: "City" },
      total: 10, moneda: "USD"
    };
    await expect(notificacionesService.generarYGuardarParaPedido(pedido))
      .rejects.toBeInstanceOf(ValidationError);
  });

  test("listarPorUsuario: debería lanzar ValidationError si usuarioId es indefinido", async () => {
    await expect(notificacionesService.listarPorUsuario(undefined, 1, 10))
      .rejects.toBeInstanceOf(ValidationError);
  });

  test("eliminar: debería lanzar ValidationError si la repo devuelve null (no existe)", async () => {
    mockNotificacionesRepo.eliminar.mockResolvedValue(null);
    await expect(notificacionesService.eliminar(999))
      .rejects.toBeInstanceOf(ValidationError);
  });

  test("marcarComoLeida: debería lanzar ValidationError si la repo devuelve null (no existe)", async () => {
    mockNotificacionesRepo.marcarComoLeida = jest.fn().mockResolvedValue(null);
    await expect(notificacionesService.marcarComoLeida(42))
      .rejects.toBeInstanceOf(ValidationError);
  });
});
*/

import { jest } from "@jest/globals";
import EstadoPedido from "../../../main/domain/EstadoPedido.js";
import Notificacion from "../../../main/domain/Notificacion.js";
import { NotificacionesService } from "../../../main/services/notificacionService.js";
import { ValidationError, PedidoNotFound } from "../../../main/errors/ApiError.js";

// Mock del repositorio
jest.mock("../../../main/repository/notificacionRepository.js", () => ({
  default: {}
}));

// Mock de Notificacion
jest.mock("../../../main/domain/Notificacion.js");

describe("NotificacionesService", () => {
  let notificacionesService;
  let mockNotificacionesRepo;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock del repositorio
    mockNotificacionesRepo = {
      agregarNotificacion: jest.fn(),
      findByPage: jest.fn(),
      contarPorUsuario: jest.fn(),
      findAllByUsuario: jest.fn(),
      contarTodasPorUsuario: jest.fn(),
      marcarComoLeida: jest.fn(),
      eliminar: jest.fn(),
      buscarPorId: jest.fn()
    };

    Notificacion.mockImplementation((usuarioDestino, mensaje, fechaAlta) => ({
      usuarioDestino,
      mensaje,
      fechaAlta,
      leida: false,
      fechaLeida: null
    }));

    notificacionesService = new NotificacionesService(mockNotificacionesRepo);
  });

  describe("constructor", () => {
    it("debe crear el servicio con la instancia del repositorio", () => {
      expect(notificacionesService.repository).toBe(mockNotificacionesRepo);
    });
  });

  describe("generarYGuardarParaPedido", () => {
    const mockComprador = { id: 1, _id: "comprador-id-1", nombre: "Juan Comprador", email: "juan@test.com" };
    const mockVendedor = { id: 2, _id: "vendedor-id-1", nombre: "Maria Vendedora", email: "maria@test.com" };

    describe("estado PENDIENTE", () => {
      it("debe generar notificaciones para todos los vendedores", async () => {
        const pedido = {
          id: "pedido-123",
          estado: EstadoPedido.PENDIENTE,
          comprador: mockComprador,
          items: [
            { 
              obtenerVendedor: jest.fn(() => mockVendedor),
              producto: { titulo: "Producto 1" }
            },
            { 
              obtenerVendedor: jest.fn(() => mockVendedor),
              producto: { titulo: "Producto 2" }
            }
          ]
        };

        mockNotificacionesRepo.agregarNotificacion.mockResolvedValue({ id: 1 });

        const result = await notificacionesService.generarYGuardarParaPedido(pedido);

        expect(Notificacion).toHaveBeenCalledTimes(3); // 2 items + 1 comprador
        expect(mockNotificacionesRepo.agregarNotificacion).toHaveBeenCalledTimes(3);
        expect(result.status).toBe(200);
        expect(result.data).toHaveLength(3); // 2 vendedores + 1 comprador
      });

      it("debe incluir el nombre del comprador y los títulos de los productos en el mensaje", async () => {
        const pedido = {
          id: "pedido-123",
          estado: EstadoPedido.PENDIENTE,
          comprador: mockComprador,
          items: [
            { 
              obtenerVendedor: jest.fn(() => mockVendedor),
              producto: { titulo: "Auriculares" }
            }
          ]
        };

        mockNotificacionesRepo.agregarNotificacion.mockResolvedValue({ id: 1 });

        await notificacionesService.generarYGuardarParaPedido(pedido);

        const notifCall = Notificacion.mock.calls[0];
        expect(notifCall[0]).toBe("vendedor-id-1"); // Ahora se pasa el _id
        expect(notifCall[1]).toContain("Juan Comprador");
        expect(notifCall[1]).toContain("Auriculares");
      });

      it("debe tirar ValidationError cuando un item no tiene vendedor", () => {
        const pedido = {
          id: "pedido-123",
          estado: EstadoPedido.CANCELADO,
          comprador: mockComprador,
          items: [
            { 
              obtenerVendedor: jest.fn(() => null),
              producto: { titulo: "Producto" }
            }
          ]
        };

        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow(ValidationError);
        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow("Item sin vendedor asignado");
      });
    });

    describe("estado ENVIADO", () => {
      it("debe generar notificación para el comprador", async () => {
        const pedido = {
          id: "pedido-456",
          estado: EstadoPedido.ENVIADO,
          comprador: mockComprador,
          items: [
            { 
              obtenerVendedor: jest.fn(() => mockVendedor),
              producto: { titulo: "Producto" }
            }
          ]
        };

        mockNotificacionesRepo.agregarNotificacion.mockResolvedValue({ id: 1 });

        const result = await notificacionesService.generarYGuardarParaPedido(pedido);

        expect(Notificacion).toHaveBeenCalledTimes(1);
        expect(Notificacion).toHaveBeenCalledWith(
          "comprador-id-1", // Ahora se pasa el _id
          expect.stringContaining("ENVIADO"),
          expect.any(Date)
        );
        expect(result.status).toBe(200);
      });

      it("debe incluir el id del pedido en el mensaje", async () => {
        const pedido = {
          id: "pedido-789",
          estado: EstadoPedido.ENVIADO,
          comprador: mockComprador,
          items: [{ obtenerVendedor: jest.fn(() => mockVendedor) }]
        };

        mockNotificacionesRepo.agregarNotificacion.mockResolvedValue({ id: 1 });

        await notificacionesService.generarYGuardarParaPedido(pedido);

        const notifCall = Notificacion.mock.calls[0];
        expect(notifCall[1]).toContain("pedido-789");
      });
    });

    describe("estado CANCELADO", () => {
      it("debe generar notificaciones para todos los vendedores", async () => {
        const pedido = {
          id: "pedido-999",
          estado: EstadoPedido.CANCELADO,
          comprador: mockComprador,
          items: [
            { obtenerVendedor: jest.fn(() => mockVendedor) },
            { obtenerVendedor: jest.fn(() => mockVendedor) }
          ]
        };

        mockNotificacionesRepo.agregarNotificacion.mockResolvedValue({ id: 1 });

        const result = await notificacionesService.generarYGuardarParaPedido(pedido);

        expect(Notificacion).toHaveBeenCalledTimes(3); // 2 items + 1 comprador
        expect(mockNotificacionesRepo.agregarNotificacion).toHaveBeenCalledTimes(3);
        expect(result.status).toBe(200);
      });

      it("debe incluir el id del pedido y el nombre del comprador en el mensaje", async () => {
        const pedido = {
          id: "pedido-abc",
          estado: EstadoPedido.CANCELADO,
          comprador: mockComprador,
          items: [{ obtenerVendedor: jest.fn(() => mockVendedor) }]
        };

        mockNotificacionesRepo.agregarNotificacion.mockResolvedValue({ id: 1 });

        await notificacionesService.generarYGuardarParaPedido(pedido);

        const notifCallVendedor = Notificacion.mock.calls[0];
        expect(notifCallVendedor[1]).toContain("pedido-abc");
        expect(notifCallVendedor[1]).toContain("CANCELADO");
      });

      it("debe tirar ValidationError cuando un item no tiene vendedor", () => {
        const pedido = {
          id: "pedido-123",
          estado: EstadoPedido.CANCELADO,
          comprador: mockComprador,
          items: [{ obtenerVendedor: jest.fn(() => null) }]
        };

        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow(ValidationError);
      });
    });

    describe("errores de validación", () => {
      it("debe tirar PedidoNotFound cuando el pedido es null", () => {
        expect(() => notificacionesService.generarYGuardarParaPedido(null))
          .toThrow(PedidoNotFound);
      });

      it("debe tirar PedidoNotFound cuando el pedido es undefined", () => {
        expect(() => notificacionesService.generarYGuardarParaPedido(undefined))
          .toThrow(PedidoNotFound);
      });

      it("debe tirar ValidationError cuando el pedido no tiene estado", () => {
        const pedido = {
          comprador: mockComprador,
          items: [{ obtenerVendedor: jest.fn(() => mockVendedor) }]
        };

        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow(ValidationError);
        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow("El pedido no tiene estado");
      });

      it("debe tirar ValidationError cuando el pedido no tiene comprador", () => {
        const pedido = {
          estado: EstadoPedido.PENDIENTE,
          items: [{ obtenerVendedor: jest.fn(() => mockVendedor) }]
        };

        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow(ValidationError);
        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow("El pedido no tiene comprador");
      });

      it("debe tirar ValidationError cuando el pedido tiene un array de items vacío", () => {
        const pedido = {
          estado: EstadoPedido.PENDIENTE,
          comprador: mockComprador,
          items: []
        };

        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow(ValidationError);
        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow("El pedido no contiene items válidos");
      });

      it("debe tirar ValidationError cuando el pedido no tiene items", () => {
        const pedido = {
          estado: EstadoPedido.PENDIENTE,
          comprador: mockComprador
        };

        expect(() => notificacionesService.generarYGuardarParaPedido(pedido))
          .toThrow(ValidationError);
      });

      it('debe retornar array vacío cuando el estado no es soportado', async () => {
        const pedido = {
          id: "pedido-123",
          estado: "ESTADO_INVALIDO",
          comprador: mockComprador,
          items: [{ obtenerVendedor: jest.fn(() => mockVendedor) }]
        };

        const result = await notificacionesService.generarYGuardarParaPedido(pedido);
        expect(result.data).toEqual([]);
        expect(result.status).toBe(200);
      });
    });

    describe("interacciones con el repositorio", () => {
      it("debe guardar todas las notificaciones generadas", async () => {
        const pedido = {
          id: "pedido-123",
          estado: EstadoPedido.PENDIENTE,
          comprador: mockComprador,
          items: [
            { obtenerVendedor: jest.fn(() => mockVendedor), producto: { titulo: "P1" } },
            { obtenerVendedor: jest.fn(() => mockVendedor), producto: { titulo: "P2" } }
          ]
        };

        mockNotificacionesRepo.agregarNotificacion
          .mockResolvedValueOnce({ id: 1 })
          .mockResolvedValueOnce({ id: 2 })
          .mockResolvedValueOnce({ id: 3 });

        await notificacionesService.generarYGuardarParaPedido(pedido);

        expect(mockNotificacionesRepo.agregarNotificacion).toHaveBeenCalledTimes(3);
      });

      it("debe manejar errores del repositorio", async () => {
        const pedido = {
          id: "pedido-123",
          estado: EstadoPedido.ENVIADO,
          comprador: mockComprador,
          items: [{ obtenerVendedor: jest.fn(() => mockVendedor) }]
        };

        const repoError = new Error("Database error");
        mockNotificacionesRepo.agregarNotificacion.mockRejectedValue(repoError);

        await expect(notificacionesService.generarYGuardarParaPedido(pedido))
          .rejects.toThrow("Database error");
      });
    });
  });

  describe("listarPorUsuario", () => {
    it("debe retornar notificaciones paginadas para el usuario", async () => {
      const mockData = [{ id: 1, mensaje: "Test" }, { id: 2, mensaje: "Test 2" }];
      mockNotificacionesRepo.findByPage.mockResolvedValue(mockData);
      mockNotificacionesRepo.contarPorUsuario.mockResolvedValue(10);

      const result = await notificacionesService.listarPorUsuario(1, 1, 5);

      expect(mockNotificacionesRepo.findByPage).toHaveBeenCalledWith(1, 1, 5, false);
      expect(mockNotificacionesRepo.contarPorUsuario).toHaveBeenCalledWith(1, false);
      expect(result.data).toEqual(mockData);
      expect(result.pagina).toBe(1);
      expect(result.porPagina).toBe(5);
      expect(result.total).toBe(10);
      expect(result.totalPaginas).toBe(2);
    });

    it("debe manejar la normalización de página y límite", async () => {
      mockNotificacionesRepo.findByPage.mockResolvedValue([]);
      mockNotificacionesRepo.contarPorUsuario.mockResolvedValue(0);

      await notificacionesService.listarPorUsuario(1, 0, 200);

      expect(mockNotificacionesRepo.findByPage).toHaveBeenCalledWith(1, 1, 100, false);
    });

    it("debe tirar ValidationError cuando usuarioId es undefined", () => {
      expect(() => notificacionesService.listarPorUsuario(undefined, 1, 10))
        .toThrow(ValidationError);
      expect(() => notificacionesService.listarPorUsuario(undefined, 1, 10))
        .toThrow("Debe especificarse usuarioId");
    });

    it("debe tirar ValidationError cuando usuarioId es null", () => {
      expect(() => notificacionesService.listarPorUsuario(null, 1, 10))
        .toThrow(ValidationError);
    });

    it("debe manejar el parámetro leidas", async () => {
      mockNotificacionesRepo.findByPage.mockResolvedValue([]);
      mockNotificacionesRepo.contarPorUsuario.mockResolvedValue(0);

      await notificacionesService.listarPorUsuario(1, 1, 10, true);

      expect(mockNotificacionesRepo.findByPage).toHaveBeenCalledWith(1, 1, 10, true);
      expect(mockNotificacionesRepo.contarPorUsuario).toHaveBeenCalledWith(1, true);
    });
  });

  describe("listarTodasPorUsuario", () => {
    it("debe retornar todas las notificaciones para el usuario", async () => {
      const mockData = [{ id: 1 }, { id: 2 }, { id: 3 }];
      mockNotificacionesRepo.findAllByUsuario.mockResolvedValue(mockData);
      mockNotificacionesRepo.contarTodasPorUsuario.mockResolvedValue(15);

      const result = await notificacionesService.listarTodasPorUsuario(1, 2, 10);

      expect(mockNotificacionesRepo.findAllByUsuario).toHaveBeenCalledWith(1, 2, 10);
      expect(result.data).toEqual(mockData);
      expect(result.pagina).toBe(2);
      expect(result.total).toBe(15);
    });

    it("debe tirar ValidationError sin usuarioId", () => {
      expect(() => notificacionesService.listarTodasPorUsuario(null, 1, 10))
        .toThrow(ValidationError);
    });
  });

  describe("listarNoLeidasPorUsuario", () => {
    it("debe retornar notificaciones no leídas", async () => {
      const mockData = [{ id: 1, leida: false }];
      mockNotificacionesRepo.findByPage.mockResolvedValue(mockData);
      mockNotificacionesRepo.contarPorUsuario.mockResolvedValue(5);

      const result = await notificacionesService.listarNoLeidasPorUsuario(1, 1, 10);

      expect(mockNotificacionesRepo.findByPage).toHaveBeenCalledWith(1, 1, 10, false);
      expect(result.data).toEqual(mockData);
    });
  });

  describe("listarLeidasPorUsuario", () => {
    it("debe retornar notificaciones leídas", async () => {
      const mockData = [{ id: 1, leida: true }];
      mockNotificacionesRepo.findByPage.mockResolvedValue(mockData);
      mockNotificacionesRepo.contarPorUsuario.mockResolvedValue(3);

      const result = await notificacionesService.listarLeidasPorUsuario(1, 1, 10);

      expect(mockNotificacionesRepo.findByPage).toHaveBeenCalledWith(1, 1, 10, true);
      expect(result.data).toEqual(mockData);
    });
  });

  describe("marcarComoLeida", () => {
    it("debe marcar la notificación como leída", async () => {
      const mockNotificacion = { id: 42, leida: true };
      mockNotificacionesRepo.marcarComoLeida.mockResolvedValue(mockNotificacion);

      const result = await notificacionesService.marcarComoLeida(42);

      expect(mockNotificacionesRepo.marcarComoLeida).toHaveBeenCalledWith(42);
      expect(result).toEqual(mockNotificacion);
    });

    it("debe tirar ValidationError cuando no se proporciona el id", () => {
      expect(() => notificacionesService.marcarComoLeida())
        .toThrow(ValidationError);
      expect(() => notificacionesService.marcarComoLeida())
        .toThrow("Debe especificarse el ID de la notificación");
    });

    it("debe tirar ValidationError cuando no se encuentra la notificación", async () => {
      mockNotificacionesRepo.marcarComoLeida.mockResolvedValue(null);

      await expect(notificacionesService.marcarComoLeida(999))
        .rejects.toThrow(ValidationError);
      await expect(notificacionesService.marcarComoLeida(999))
        .rejects.toThrow("No se encontró notificación con id 999");
    });
  });

  describe("eliminar", () => {
    it("debe eliminar la notificación exitosamente", async () => {
      const mockNotificacion = { id: 5, mensaje: "Test" };
      mockNotificacionesRepo.eliminar.mockResolvedValue(mockNotificacion);

      const result = await notificacionesService.eliminar(5);

      expect(mockNotificacionesRepo.eliminar).toHaveBeenCalledWith(5);
      expect(result.data).toEqual(mockNotificacion);
      expect(result.status).toBe(200);
    });

    it("debe tirar ValidationError cuando no se encuentra la notificación", async () => {
      mockNotificacionesRepo.eliminar.mockResolvedValue(null);

      await expect(notificacionesService.eliminar(999))
        .rejects.toThrow(ValidationError);
      await expect(notificacionesService.eliminar(999))
        .rejects.toThrow("Notificación con id 999 no encontrada");
    });
  });

  describe("obtenerPorUsuario", () => {
    it("debe retornar la notificación para el usuario autorizado", async () => {
      const mockNotificacion = {
        id: 10,
        usuarioDestino: { _id: { toString: () => "1" } },
        mensaje: "Test"
      };
      mockNotificacionesRepo.buscarPorId.mockResolvedValue(mockNotificacion);

      const result = await notificacionesService.obtenerPorUsuario("1", 10);

      expect(result.data).toEqual(mockNotificacion);
      expect(result.status).toBe(200);
    });

    it("debe tirar ValidationError cuando no se proporciona el usuarioId", () => {
      expect(() => notificacionesService.obtenerPorUsuario(null, 1))
        .toThrow(ValidationError);
    });

    it("debe tirar ValidationError cuando no se proporciona el notificacionId", () => {
      expect(() => notificacionesService.obtenerPorUsuario(1, null))
        .toThrow(ValidationError);
    });

    it("debe tirar ValidationError cuando no se encuentra la notificación", async () => {
      mockNotificacionesRepo.buscarPorId.mockResolvedValue(null);

      await expect(notificacionesService.obtenerPorUsuario(1, 999))
        .rejects.toThrow(ValidationError);
    });

    it("debe tirar ValidationError cuando el usuario no está autorizado", async () => {
      const mockNotificacion = {
        id: 10,
        usuarioDestino: { _id: { toString: () => "1" } },
        mensaje: "Test"
      };
      mockNotificacionesRepo.buscarPorId.mockResolvedValue(mockNotificacion);

      await expect(notificacionesService.obtenerPorUsuario("2", 10))
        .rejects.toThrow(ValidationError);
      await expect(notificacionesService.obtenerPorUsuario("2", 10))
        .rejects.toThrow("No tienes permiso para ver esta notificación");
    });
  });

  describe("escenarios de integración", () => {
    it("debe manejar correctamente las operaciones concurrentes", async () => {
      const pedido = {
        id: "pedido-123",
        estado: EstadoPedido.ENVIADO,
        comprador: { id: 1, nombre: "Test" },
        items: [{ obtenerVendedor: jest.fn(() => ({ id: 2 })) }]
      };

      mockNotificacionesRepo.agregarNotificacion.mockResolvedValue({ id: 1 });
      mockNotificacionesRepo.findByPage.mockResolvedValue([]);
      mockNotificacionesRepo.contarPorUsuario.mockResolvedValue(0);

      const [generarResult, listarResult] = await Promise.all([
        notificacionesService.generarYGuardarParaPedido(pedido),
        notificacionesService.listarPorUsuario(1, 1, 10)
      ]);

      expect(generarResult.status).toBe(200);
      expect(listarResult.data).toEqual([]);
    });

    it("debe manejar errores del repositorio correctamente", async () => {
      const repoError = new Error("Database connection failed");
      mockNotificacionesRepo.findByPage.mockRejectedValue(repoError);

      await expect(notificacionesService.listarPorUsuario(1, 1, 10))
        .rejects.toThrow("Database connection failed");
    });
  });
});