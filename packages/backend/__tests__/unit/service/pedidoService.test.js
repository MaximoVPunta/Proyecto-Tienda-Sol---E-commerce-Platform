/*import { jest } from "@jest/globals";
import Pedido from "../../../main/domain/Pedido.js";
import ItemPedido from "../../../main/domain/ItemPedido.js";
import EstadoPedido from "../../../main/domain/EstadoPedido.js";
import ApiError, { PedidoNotFound } from "../../../main/errors/ApiError.js";
import {
  PedidoService
} from "../../../main/services/pedidoService.js";
import {
  PedidoCanceladoError,
  PedidoNoCancelableError,
  PedidoNoEnviableError,
  PedidoTransicionInvalidaError
} from "../../../main/errors/ApiError.js";


// Mocks de repositorios
const mockPedidosRepo = {
  agregarPedido: jest.fn(),
  buscarPedidoPorId: jest.fn(),
  listarPedidosPorUsuario: jest.fn(),
  actualizarPedido: jest.fn(),
};

const mockProductosRepo = {
  buscarProductoPorId: jest.fn(),
};

const mockNotificacionesService = {
  generarYGuardarParaPedido: jest.fn(),
};


jest.mock("../../../main/domain/Pedido.js", () => {
  return jest.fn().mockImplementation((comprador, items, moneda, direccion, estado, fecha, historial) => ({
    comprador,
    items,
    moneda,
    direccion,
    estado,
    fecha,
    historial,
    validarStock: jest.fn().mockReturnValue(true),
    actualizarEstado: jest.fn(),
  }));
});

jest.mock("../../../main/domain/ItemPedido.js", () => {
  return jest.fn().mockImplementation((producto, cantidad, precio) => ({
    producto,
    cantidad,
    subtotal: jest.fn(() => cantidad * precio),
    stockSuficiente: jest.fn(() => true),
  }));
});

describe("PedidoService", () => {
  let pedidoService;

  beforeEach(() => {
    jest.clearAllMocks();
    pedidoService = new PedidoService(mockPedidosRepo, mockProductosRepo, mockNotificacionesService);
  });

  describe("crearPedido", () => {
    test("debería crear un pedido correctamente", async () => {
      const productoMock = { id: 1, precio: 100, reducirStock: jest.fn() };
      mockProductosRepo.buscarProductoPorId.mockReturnValue(productoMock);

      const input = {
        comprador: { nombre: "Usuario1" },
        items: [{ productoId: 1, cantidad: 2 }],
        moneda: "USD",
        direccionEntrega: { calle: "Calle", altura: 123, ciudad: "Ciudad" }
      };

      const pedidoGuardado = { id: 1 };
      mockPedidosRepo.agregarPedido.mockReturnValue(pedidoGuardado);

      const resultado = await pedidoService.crearPedido(input);

      expect(mockProductosRepo.buscarProductoPorId).toHaveBeenCalledWith(1);
      expect(mockPedidosRepo.agregarPedido).toHaveBeenCalled();
      expect(mockNotificacionesService.generarYGuardarParaPedido).toHaveBeenCalledWith(pedidoGuardado);
      expect(resultado).toEqual(pedidoGuardado);
    });

    test("debería rechazar si algún producto no existe", async () => {
      mockProductosRepo.buscarProductoPorId.mockReturnValue(null);

      const input = {
        comprador: {},
        items: [{ productoId: 99, cantidad: 1 }],
        moneda: "USD",
        direccionEntrega: {}
      };

      await expect(pedidoService.crearPedido(input))
        .rejects
        .toThrow(ApiError);
    });

    test("debería rechazar si stock insuficiente", async () => {
      const productoMock = { id: 1, precio: 100, reducirStock: jest.fn() };
      const pedidoMock = new Pedido({}, [], "USD", {}, EstadoPedido.PENDIENTE, new Date(), []);
      pedidoMock.validarStock = jest.fn().mockReturnValue(false);

      mockProductosRepo.buscarProductoPorId.mockReturnValue(productoMock);
      Pedido.mockImplementation(() => pedidoMock);

      const input = {
        comprador: {},
        items: [{ productoId: 1, cantidad: 10 }],
        moneda: "USD",
        direccionEntrega: {}
      };

      await expect(pedidoService.crearPedido(input))
        .rejects
        .toThrow(ApiError);
    });
  });

  describe("obtenerPedido", () => {
    test("debería devolver un pedido existente", async () => {
      const pedidoMock = { id: 1 };
      mockPedidosRepo.buscarPedidoPorId.mockReturnValue(pedidoMock);

      const resultado = await pedidoService.obtenerPedido(1);
      expect(resultado).toEqual(pedidoMock);
    });

    test("debería lanzar PedidoNotFound si no existe", async () => {
      mockPedidosRepo.buscarPedidoPorId.mockReturnValue(null);
      await expect(pedidoService.obtenerPedido(99))
        .rejects
        .toBeInstanceOf(PedidoNotFound);
    });
  });

  describe("actualizarEstadoPedido", () => {
    let pedidoMock;
    beforeEach(() => {
      pedidoMock = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        items: [{ producto: { aumentarStock: jest.fn() }, cantidad: 2 }],
        actualizarEstado: jest.fn()
      };
      mockPedidosRepo.buscarPedidoPorId.mockReturnValue(pedidoMock);
    });

    test("debería actualizar a CONFIRMADO desde PENDIENTE", async () => {
      const resultado = await pedidoService.actualizarEstadoPedido(1, EstadoPedido.CONFIRMADO, {}, "motivo");
      expect(pedidoMock.actualizarEstado).toHaveBeenCalledWith(EstadoPedido.CONFIRMADO, {}, "motivo");
    });

    test("debería rechazar al intentar cancelar un pedido ENVIADO", async () => {
      pedidoMock.estado = EstadoPedido.ENVIADO;
      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.CANCELADO, {}, "motivo"))
        .rejects
        .toBeInstanceOf(PedidoNoCancelableError);
    });

    test("debería rechazar al actualizar a ENVIADO desde estado inválido", async () => {
      pedidoMock.estado = EstadoPedido.CANCELADO;
      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.ENVIADO, {}, "motivo"))
        .rejects
        .toBeInstanceOf(PedidoCanceladoError);
    });

    test("debería rechazar transiciones inválidas", async () => {
      pedidoMock.estado = EstadoPedido.PENDIENTE;
      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.EN_PREPARACION, {}, "motivo"))
        .rejects
        .toBeInstanceOf(PedidoTransicionInvalidaError);
    });
  });

  describe("listarPedidosPorUsuario", () => {
    test("debería listar pedidos de un usuario", async () => {
      const pedidos = [{ id: 1 }, { id: 2 }];
      mockPedidosRepo.listarPedidosPorUsuario.mockReturnValue(pedidos);

      const resultado = await pedidoService.listarPorUsuario(5);
      expect(resultado).toEqual(pedidos);
      expect(mockPedidosRepo.listarPedidosPorUsuario).toHaveBeenCalledWith(5);
    });
  });

  describe("PedidoService - casos adicionales de validación y errores de dominio", () => {
    
  test("actualizarEstadoPedido: debería lanzar PedidoNotFound si el pedido no existe", async () => {
    mockPedidosRepo.buscarPedidoPorId.mockReturnValue(null);
    await expect(pedidoService.actualizarEstadoPedido(123, EstadoPedido.CONFIRMADO, {}, ""))
      .rejects.toBeInstanceOf(PedidoNotFound);
  });

  test("actualizarEstadoPedido: debería lanzar PedidoCanceladoError si el pedido ya está cancelado", async () => {
    mockPedidosRepo.buscarPedidoPorId.mockReturnValue({ id: 1, estado: EstadoPedido.CANCELADO });
    await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.ENVIADO, {}, ""))
      .rejects.toBeInstanceOf(PedidoCanceladoError);
  });

  test("actualizarEstadoPedido: debería lanzar PedidoNoCancelableError si se intenta cancelar un pedido ENVIADO", async () => {
    mockPedidosRepo.buscarPedidoPorId.mockReturnValue({
      id: 2,
      estado: EstadoPedido.ENVIADO,
      items: [{ producto: { aumentarStock: jest.fn() }, cantidad: 1 }],
      actualizarEstado: jest.fn()
    });
    await expect(pedidoService.actualizarEstadoPedido(2, EstadoPedido.CANCELADO, {}, "motivo"))
      .rejects.toBeInstanceOf(PedidoNoCancelableError);
  });

  test("actualizarEstadoPedido: debería lanzar PedidoTransicionInvalidaError para transiciones no permitidas", async () => {
    mockPedidosRepo.buscarPedidoPorId.mockReturnValue({
      id: 3,
      estado: EstadoPedido.PENDIENTE,
      items: [],
      actualizarEstado: jest.fn()
    });
    await expect(pedidoService.actualizarEstadoPedido(3, EstadoPedido.EN_PREPARACION, {}, ""))
      .rejects.toBeInstanceOf(PedidoTransicionInvalidaError);
  });
});
});
*/

import { jest } from "@jest/globals";
import { PedidoService } from "../../../main/services/pedidoService.js";
import {
  PedidoNotFound,
  ValidationError,
  ProductoNotFound,
  BusinessError,
  PedidoCanceladoError,
  PedidoNoCancelableError,
  PedidoNoEnviableError,
  PedidoTransicionInvalidaError
} from "../../../main/errors/ApiError.js";
import EstadoPedido from "../../../main/domain/EstadoPedido.js";

jest.mock("../../../main/repository/pedidoRepository.js", () => ({
  default: {}
}));

jest.mock("../../../main/repository/productoRepository.js", () => ({
  default: {}
}));

jest.mock("../../../main/services/notificacionService.js", () => ({
  default: {}
}));

describe("PedidoService", () => {
  let pedidoService;
  let mockPedidosRepo;
  let mockProductosRepo;
  let mockNotificacionesService;

  beforeEach(() => {
    jest.clearAllMocks();

    mockPedidosRepo = {
      agregarPedido: jest.fn(),
      buscarPedidoPorId: jest.fn(),
      findByPage: jest.fn(),
      contarTodos: jest.fn(),
      buscarPorVendedor: jest.fn(),
      actualizarPedido: jest.fn()
    };

    mockProductosRepo = {
      buscarProductoPorId: jest.fn(),
      actualizar: jest.fn()
    };

    mockNotificacionesService = {
      generarYGuardarParaPedido: jest.fn()
    };

    pedidoService = new PedidoService(mockPedidosRepo, mockProductosRepo, mockNotificacionesService);
  });

  describe("constructor", () => {
    it("debe crear el servicio con las instancias de repositorios y servicios", () => {
      expect(pedidoService.pedidosRepository).toBe(mockPedidosRepo);
      expect(pedidoService.productosRepository).toBe(mockProductosRepo);
      expect(pedidoService.notificacionesService).toBe(mockNotificacionesService);
    });
  });

  describe("crearPedido", () => {
    const direccionValida = {
      calle: "Av. Corrientes",
      altura: 1234,
      ciudad: "CABA",
      provincia: "Buenos Aires",
      pais: "Argentina",
      codigoPostal: "1043"
    };

    it("debería crear pedido con datos completos", async () => {
      const producto = {
        id: 1,
        titulo: "Laptop",
        precio: 1000,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };

      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockPedidosRepo.agregarPedido.mockResolvedValue({ id: 1, total: 2000 });
      mockProductosRepo.actualizar.mockResolvedValue({});
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      const input = {
        comprador: { id: 1, nombre: "Juan" },
        items: [{ productoId: 1, cantidad: 2 }],
        direccionEntrega: direccionValida
      };

      const resultado = await pedidoService.crearPedido(input);

      expect(mockProductosRepo.buscarProductoPorId).toHaveBeenCalledWith(1);
      expect(producto.reducirStock).toHaveBeenCalledWith(2);
      expect(mockPedidosRepo.agregarPedido).toHaveBeenCalled();
      expect(mockNotificacionesService.generarYGuardarParaPedido).toHaveBeenCalled();
      expect(resultado.status).toBe(201);
      expect(resultado.data).toBeDefined();
    });

    it("debería crear pedido con múltiples items", async () => {
      const producto1 = {
        id: 1,
        precio: 100,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };
      const producto2 = {
        id: 2,
        precio: 200,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };

      mockProductosRepo.buscarProductoPorId
        .mockResolvedValueOnce(producto1)
        .mockResolvedValueOnce(producto2);
      mockPedidosRepo.agregarPedido.mockResolvedValue({ id: 1 });
      mockProductosRepo.actualizar.mockResolvedValue({});
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      const input = {
        comprador: { id: 1 },
        items: [
          { productoId: 1, cantidad: 2 },
          { productoId: 2, cantidad: 1 }
        ],
        direccionEntrega: direccionValida
      };

      const resultado = await pedidoService.crearPedido(input);

      expect(mockProductosRepo.buscarProductoPorId).toHaveBeenCalledTimes(2);
      expect(producto1.reducirStock).toHaveBeenCalledWith(2);
      expect(producto2.reducirStock).toHaveBeenCalledWith(1);
      expect(resultado.status).toBe(201);
    });

    it("debería establecer estado PENDIENTE por defecto", async () => {
      const producto = {
        id: 1,
        precio: 100,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };

      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockPedidosRepo.agregarPedido.mockResolvedValue({ id: 1 });
      mockProductosRepo.actualizar.mockResolvedValue({});
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      const input = {
        comprador: { id: 1 },
        items: [{ productoId: 1, cantidad: 1 }],
        direccionEntrega: direccionValida
      };

      await pedidoService.crearPedido(input);

      const pedidoCreado = mockPedidosRepo.agregarPedido.mock.calls[0][0];
      expect(pedidoCreado.estado).toBe(EstadoPedido.PENDIENTE);
    });

    it("debería calcular el total correctamente", async () => {
      const producto1 = {
        id: 1,
        precio: 100,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };
      const producto2 = {
        id: 2,
        precio: 50,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };

      mockProductosRepo.buscarProductoPorId
        .mockResolvedValueOnce(producto1)
        .mockResolvedValueOnce(producto2);
      mockPedidosRepo.agregarPedido.mockResolvedValue({ id: 1 });
      mockProductosRepo.actualizar.mockResolvedValue({});
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      const input = {
        comprador: { id: 1 },
        items: [
          { productoId: 1, cantidad: 2 },
          { productoId: 2, cantidad: 3 }
        ],
        direccionEntrega: direccionValida
      };

      await pedidoService.crearPedido(input);

      const pedidoCreado = mockPedidosRepo.agregarPedido.mock.calls[0][0];
      expect(pedidoCreado.total).toBe(350); // (100*2) + (50*3)
    });

    it("debería tirar ValidationError cuando direccionEntrega es string", () => {
      const input = {
        comprador: { id: 1 },
        items: [{ productoId: 1, cantidad: 1 }],
        direccionEntrega: "Calle 123"
      };

      expect(() => pedidoService.crearPedido(input))
        .toThrow(ValidationError);
      expect(() => pedidoService.crearPedido(input))
        .toThrow("direccionEntrega debe ser un objeto");
    });

    it("debería tirar ValidationError cuando falta campo calle", () => {
      const input = {
        comprador: { id: 1 },
        items: [{ productoId: 1, cantidad: 1 }],
        direccionEntrega: {
          altura: 1234,
          ciudad: "CABA",
          provincia: "Buenos Aires",
          pais: "Argentina",
          codigoPostal: "1043"
        }
      };

      expect(() => pedidoService.crearPedido(input))
        .toThrow(ValidationError);
      expect(() => pedidoService.crearPedido(input))
        .toThrow("Faltan campos en direccionEntrega: calle");
    });

    it("debería tirar ValidationError cuando faltan múltiples campos", () => {
      const input = {
        comprador: { id: 1 },
        items: [{ productoId: 1, cantidad: 1 }],
        direccionEntrega: {
          calle: "Av. Corrientes",
          ciudad: "CABA"
        }
      };

      expect(() => pedidoService.crearPedido(input))
        .toThrow(ValidationError);
      expect(() => pedidoService.crearPedido(input))
        .toThrow("altura, provincia, pais, codigoPostal");
    });

    it("debería tirar ProductoNotFound cuando el producto no existe", async () => {
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(null);

      const input = {
        comprador: { id: 1 },
        items: [{ productoId: 999, cantidad: 1 }],
        direccionEntrega: direccionValida
      };

      await expect(pedidoService.crearPedido(input))
        .rejects.toThrow(ProductoNotFound);
      await expect(pedidoService.crearPedido(input))
        .rejects.toThrow("Producto con ID 999 no encontrado");
    });

    it("debería tirar ValidationError cuando stock es insuficiente", async () => {
      const producto = {
        id: 1,
        titulo: "Laptop",
        precio: 1000,
        moneda: "USD",
        estaDisponible: jest.fn(() => false)
      };

      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);

      const input = {
        comprador: { id: 1 },
        items: [{ productoId: 1, cantidad: 100 }],
        direccionEntrega: direccionValida
      };

      await expect(pedidoService.crearPedido(input))
        .rejects.toThrow(ValidationError);
      await expect(pedidoService.crearPedido(input))
        .rejects.toThrow("Stock insuficiente para el producto Laptop");
    });

    it("debería crear historial de estados con estado inicial", async () => {
      const producto = {
        id: 1,
        precio: 100,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };

      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockPedidosRepo.agregarPedido.mockResolvedValue({ id: 1 });
      mockProductosRepo.actualizar.mockResolvedValue({});
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      const input = {
        comprador: { id: 1, nombre: "Juan" },
        items: [{ productoId: 1, cantidad: 1 }],
        direccionEntrega: direccionValida
      };

      await pedidoService.crearPedido(input);

      const pedidoCreado = mockPedidosRepo.agregarPedido.mock.calls[0][0];
      expect(pedidoCreado.historialEstados).toHaveLength(1);
      expect(pedidoCreado.historialEstados[0].estado).toBe(EstadoPedido.PENDIENTE);
      expect(pedidoCreado.historialEstados[0].motivo).toBe("Pedido creado");
    });
  });

  describe("obtenerPedido", () => {
    it("debería retornar pedido cuando existe", async () => {
      const pedido = { id: 1, comprador: { id: 1 }, total: 1000 };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      const resultado = await pedidoService.obtenerPedido(1);

      expect(mockPedidosRepo.buscarPedidoPorId).toHaveBeenCalledWith(1);
      expect(resultado.data).toEqual(pedido);
      expect(resultado.status).toBe(200);
    });

    it("debería tirar PedidoNotFound cuando el pedido no existe", async () => {
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(null);

      await expect(pedidoService.obtenerPedido(999))
        .rejects.toThrow(PedidoNotFound);
    });

    it("debería tirar PedidoNotFound cuando el repositorio retorna undefined", async () => {
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(undefined);

      await expect(pedidoService.obtenerPedido(888))
        .rejects.toThrow(PedidoNotFound);
    });
  });

  describe("listarTodos", () => {
    it("debería listar pedidos con paginación", async () => {
      const pedidos = [
        { id: 1, total: 100 },
        { id: 2, total: 200 }
      ];
      mockPedidosRepo.findByPage.mockResolvedValue(pedidos);
      mockPedidosRepo.contarTodos.mockResolvedValue(2);

      const resultado = await pedidoService.listarTodos(1, 10);

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, "-createdAt");
      expect(mockPedidosRepo.contarTodos).toHaveBeenCalledWith({});
      expect(resultado.data.data).toEqual(pedidos);
      expect(resultado.data.pagina).toBe(1);
      expect(resultado.data.porPagina).toBe(10);
      expect(resultado.data.total).toBe(2);
      expect(resultado.status).toBe(200);
    });

    it("debería normalizar página negativa a 1", async () => {
      mockPedidosRepo.findByPage.mockResolvedValue([]);
      mockPedidosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await pedidoService.listarTodos(-5, 10);

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, "-createdAt");
      expect(resultado.data.pagina).toBe(1);
    });

    it("debería limitar el límite a 100", async () => {
      mockPedidosRepo.findByPage.mockResolvedValue([]);
      mockPedidosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await pedidoService.listarTodos(1, 500);

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(1, 100, {}, "-createdAt");
      expect(resultado.data.porPagina).toBe(100);
    });

    it("debería manejar filtros personalizados", async () => {
      mockPedidosRepo.findByPage.mockResolvedValue([]);
      mockPedidosRepo.contarTodos.mockResolvedValue(0);

      const filtros = { estado: EstadoPedido.PENDIENTE };
      await pedidoService.listarTodos(1, 10, filtros);

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(1, 10, filtros, "-createdAt");
      expect(mockPedidosRepo.contarTodos).toHaveBeenCalledWith(filtros);
    });

    it("debería manejar orden personalizado", async () => {
      mockPedidosRepo.findByPage.mockResolvedValue([]);
      mockPedidosRepo.contarTodos.mockResolvedValue(0);

      await pedidoService.listarTodos(1, 10, {}, "total");

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, "total");
    });

    it("debería calcular total de páginas correctamente", async () => {
      mockPedidosRepo.findByPage.mockResolvedValue([]);
      mockPedidosRepo.contarTodos.mockResolvedValue(25);

      const resultado = await pedidoService.listarTodos(1, 10);

      expect(resultado.data.totalPaginas).toBe(3);
    });
  });

  describe("obtenerPedidoPorUsuario", () => {
    it("debería retornar pedido cuando el usuario es el comprador", async () => {
      const pedido = {
        id: 1,
        comprador: { _id: { toString: () => "user123" } },
        total: 1000
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      const resultado = await pedidoService.obtenerPedidoPorUsuario("user123", 1);

      expect(resultado.data).toEqual(pedido);
      expect(resultado.status).toBe(200);
    });

    it("debería tirar BusinessError cuando el usuario no es el comprador", async () => {
      const pedido = {
        id: 1,
        comprador: { _id: { toString: () => "user123" } },
        total: 1000
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.obtenerPedidoPorUsuario("user999", 1))
        .rejects.toThrow(BusinessError);
    });

    it("debería tirar PedidoNotFound cuando el pedido no existe", async () => {
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(null);

      await expect(pedidoService.obtenerPedidoPorUsuario("user123", 999))
        .rejects.toThrow(PedidoNotFound);
    });
  });

  describe("listarPorUsuario", () => {
    it("debería listar pedidos del usuario con paginación", async () => {
      const pedidos = [{ id: 1 }, { id: 2 }];
      mockPedidosRepo.findByPage.mockResolvedValue(pedidos);
      mockPedidosRepo.contarTodos.mockResolvedValue(2);

      const resultado = await pedidoService.listarPorUsuario("user123", 1, 10);

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(
        1,
        10,
        { usuarioId: "user123", estado: null },
        null
      );
      expect(resultado.data.data).toEqual(pedidos);
      expect(resultado.status).toBe(200);
    });

    it("debería filtrar por estado cuando se proporciona", async () => {
      mockPedidosRepo.findByPage.mockResolvedValue([]);
      mockPedidosRepo.contarTodos.mockResolvedValue(0);

      await pedidoService.listarPorUsuario("user123", 1, 10, EstadoPedido.ENVIADO);

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(
        1,
        10,
        { usuarioId: "user123", estado: EstadoPedido.ENVIADO },
        null
      );
    });

    it("debería manejar orden personalizado", async () => {
      mockPedidosRepo.findByPage.mockResolvedValue([]);
      mockPedidosRepo.contarTodos.mockResolvedValue(0);

      await pedidoService.listarPorUsuario("user123", 1, 10, null, "total");

      expect(mockPedidosRepo.findByPage).toHaveBeenCalledWith(
        1,
        10,
        { usuarioId: "user123", estado: null },
        "total"
      );
    });
  });

  describe("listarPorVendedor", () => {
    it("debería retornar pedidos del vendedor", async () => {
      const pedidos = [
        { id: 1, items: [{ producto: { vendedor: { id: 5 } } }] },
        { id: 2, items: [{ producto: { vendedor: { id: 5 } } }] }
      ];
      mockPedidosRepo.buscarPorVendedor.mockResolvedValue(pedidos);

      const resultado = await pedidoService.listarPorVendedor(5);

      expect(mockPedidosRepo.buscarPorVendedor).toHaveBeenCalledWith(5);
      expect(resultado.data).toEqual(pedidos);
      expect(resultado.status).toBe(200);
    });

    it("debería retornar array vacío cuando el vendedor no tiene pedidos", async () => {
      mockPedidosRepo.buscarPorVendedor.mockResolvedValue([]);

      const resultado = await pedidoService.listarPorVendedor(999);

      expect(resultado.data).toEqual([]);
    });

    it("debería tirar ValidationError cuando no se proporciona vendedorId", async () => {
      await expect(pedidoService.listarPorVendedor(null))
        .rejects.toThrow(ValidationError);
      await expect(pedidoService.listarPorVendedor(null))
        .rejects.toThrow("ID de Vendedor no proporcionado");
    });

    it("debería tirar ValidationError cuando vendedorId es undefined", async () => {
      await expect(pedidoService.listarPorVendedor(undefined))
        .rejects.toThrow(ValidationError);
    });
  });

  describe("actualizarEstadoPedido", () => {
    it("debería actualizar estado de PENDIENTE a CONFIRMADO", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        actualizarEstado: jest.fn(),
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);
      mockPedidosRepo.actualizarPedido.mockResolvedValue(pedido);
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      const resultado = await pedidoService.actualizarEstadoPedido(
        1,
        EstadoPedido.CONFIRMADO,
        { id: 1 },
        "Confirmado por el vendedor"
      );

      expect(pedido.actualizarEstado).toHaveBeenCalledWith(
        EstadoPedido.CONFIRMADO,
        { id: 1 },
        "Confirmado por el vendedor"
      );
      expect(resultado.status).toBe(200);
    });

    it("debería actualizar estado de CONFIRMADO a EN_PREPARACION", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.CONFIRMADO,
        actualizarEstado: jest.fn(),
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);
      mockPedidosRepo.actualizarPedido.mockResolvedValue(pedido);
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      await pedidoService.actualizarEstadoPedido(1, EstadoPedido.EN_PREPARACION, {}, "");

      expect(pedido.actualizarEstado).toHaveBeenCalledWith(EstadoPedido.EN_PREPARACION, {}, "");
    });

    it("debería actualizar estado de EN_PREPARACION a ENVIADO", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.EN_PREPARACION,
        actualizarEstado: jest.fn(),
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);
      mockPedidosRepo.actualizarPedido.mockResolvedValue(pedido);
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      await pedidoService.actualizarEstadoPedido(1, EstadoPedido.ENVIADO, {}, "");

      expect(pedido.actualizarEstado).toHaveBeenCalledWith(EstadoPedido.ENVIADO, {}, "");
    });

    it("debería actualizar estado de ENVIADO a ENTREGADO y vender productos", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.ENVIADO,
        actualizarEstado: jest.fn(),
        venderProductos: jest.fn(),
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);
      mockPedidosRepo.actualizarPedido.mockResolvedValue(pedido);
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      await pedidoService.actualizarEstadoPedido(1, EstadoPedido.ENTREGADO, {}, "");

      expect(pedido.venderProductos).toHaveBeenCalled();
      expect(pedido.actualizarEstado).toHaveBeenCalledWith(EstadoPedido.ENTREGADO, {}, "");
    });

    it("debería cancelar pedido PENDIENTE y restaurar stock", async () => {
      const producto = { aumentarStock: jest.fn() };
      const pedido = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        actualizarEstado: jest.fn(),
        items: [{ producto, cantidad: 5 }]
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);
      mockPedidosRepo.actualizarPedido.mockResolvedValue(pedido);
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      await pedidoService.actualizarEstadoPedido(1, EstadoPedido.CANCELADO, {}, "Cliente canceló");

      expect(producto.aumentarStock).toHaveBeenCalledWith(5);
      expect(pedido.actualizarEstado).toHaveBeenCalledWith(EstadoPedido.CANCELADO, {}, "Cliente canceló");
    });

    it("debería tirar PedidoNotFound cuando el pedido no existe", async () => {
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(null);

      await expect(pedidoService.actualizarEstadoPedido(999, EstadoPedido.CONFIRMADO, {}, ""))
        .rejects.toThrow(PedidoNotFound);
    });

    it("debería tirar PedidoCanceladoError cuando el pedido ya está cancelado", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.CANCELADO,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.ENVIADO, {}, ""))
        .rejects.toThrow(PedidoCanceladoError);
    });

    it("debería tirar PedidoNoCancelableError al intentar cancelar pedido ENTREGADO", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.ENTREGADO,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.CANCELADO, {}, ""))
        .rejects.toThrow(PedidoNoCancelableError);
    });

    it("debería tirar PedidoNoCancelableError al intentar cancelar pedido CANCELADO", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.CANCELADO,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.CANCELADO, {}, ""))
        .rejects.toThrow(PedidoCanceladoError);
    });

    it("debería tirar PedidoNoEnviableError al intentar enviar pedido CANCELADO", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.ENTREGADO,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.ENVIADO, {}, ""))
        .rejects.toThrow(PedidoNoEnviableError);
    });

    it("debería tirar PedidoTransicionInvalidaError para CONFIRMADO desde estado diferente a PENDIENTE", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.ENVIADO,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.CONFIRMADO, {}, ""))
        .rejects.toThrow(PedidoTransicionInvalidaError);
    });

    it("debería tirar PedidoTransicionInvalidaError para EN_PREPARACION desde estado diferente a CONFIRMADO", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.EN_PREPARACION, {}, ""))
        .rejects.toThrow(PedidoTransicionInvalidaError);
    });

    it("debería tirar PedidoTransicionInvalidaError para ENTREGADO desde estado diferente a ENVIADO", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, EstadoPedido.ENTREGADO, {}, ""))
        .rejects.toThrow(PedidoTransicionInvalidaError);
    });

    it("debería tirar PedidoTransicionInvalidaError para estado desconocido", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);

      await expect(pedidoService.actualizarEstadoPedido(1, "ESTADO_INVALIDO", {}, ""))
        .rejects.toThrow(PedidoTransicionInvalidaError);
    });

    it("debería generar notificaciones después de actualizar estado", async () => {
      const pedido = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        actualizarEstado: jest.fn(),
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedido);
      mockPedidosRepo.actualizarPedido.mockResolvedValue(pedido);
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      await pedidoService.actualizarEstadoPedido(1, EstadoPedido.CONFIRMADO, {}, "");

      expect(mockNotificacionesService.generarYGuardarParaPedido).toHaveBeenCalledWith(pedido);
    });
  });

  describe("integration scenarios", () => {
    it("debería manejar flujo completo de creación y actualización de pedido", async () => {
      const direccionValida = {
        calle: "Av. Corrientes",
        altura: 1234,
        ciudad: "CABA",
        provincia: "Buenos Aires",
        pais: "Argentina",
        codigoPostal: "1043"
      };

      const producto = {
        id: 1,
        precio: 100,
        moneda: "USD",
        estaDisponible: jest.fn(() => true),
        reducirStock: jest.fn()
      };

      // Crear pedido
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockPedidosRepo.agregarPedido.mockResolvedValue({ id: 1, estado: EstadoPedido.PENDIENTE });
      mockProductosRepo.actualizar.mockResolvedValue({});
      mockNotificacionesService.generarYGuardarParaPedido.mockResolvedValue({});

      const inputCrear = {
        comprador: { id: 1 },
        items: [{ productoId: 1, cantidad: 2 }],
        direccionEntrega: direccionValida
      };

      const pedidoCreado = await pedidoService.crearPedido(inputCrear);

      // Actualizar estado
      const pedidoParaActualizar = {
        id: 1,
        estado: EstadoPedido.PENDIENTE,
        actualizarEstado: jest.fn(),
        items: []
      };
      mockPedidosRepo.buscarPedidoPorId.mockResolvedValue(pedidoParaActualizar);
      mockPedidosRepo.actualizarPedido.mockResolvedValue(pedidoParaActualizar);

      await pedidoService.actualizarEstadoPedido(1, EstadoPedido.CONFIRMADO, {}, "");

      expect(pedidoCreado.status).toBe(201);
      expect(pedidoParaActualizar.actualizarEstado).toHaveBeenCalled();
    });

    it("debería manejar múltiples pedidos del mismo usuario", async () => {
      const pedidos = [
        { id: 1, comprador: { id: "user123" } },
        { id: 2, comprador: { id: "user123" } },
        { id: 3, comprador: { id: "user123" } }
      ];
      mockPedidosRepo.findByPage.mockResolvedValue(pedidos);
      mockPedidosRepo.contarTodos.mockResolvedValue(3);

      const resultado = await pedidoService.listarPorUsuario("user123", 1, 10);

      expect(resultado.data.data).toHaveLength(3);
      expect(resultado.data.total).toBe(3);
    });
  });
});