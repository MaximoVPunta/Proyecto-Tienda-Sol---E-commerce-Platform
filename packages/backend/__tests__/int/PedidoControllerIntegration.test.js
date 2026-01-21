import request from "supertest";
import express from "express";
import PedidoController from "../../main/controllers/pedidoController.js";
import EstadoPedido from "../../main/domain/EstadoPedido.js";
import { ProductoNotFound, PedidoNotFound, PedidoTransicionInvalidaError } from "../../main/errors/ApiError.js";

jest.setTimeout(30000);

/**
 * Tests de Integración: PedidoController
 * 
 * Estos tests verifican que el controlador maneja correctamente las peticiones HTTP
 * y se integra adecuadamente con el servicio (con el servicio mockeado)
 */
describe("Integración: PedidoController", () => {
  let app;
  let mockPedidoService;

  beforeEach(() => {
    // Mock del servicio con todas sus operaciones
    mockPedidoService = {
      crearPedido: jest.fn(),
      obtenerPedido: jest.fn(),
      actualizarEstadoPedido: jest.fn(),
    };

    // Reemplazar el servicio en el controlador
    PedidoController.pedidoService = mockPedidoService;

    // Configurar aplicación Express sin middlewares de autenticación
    app = express();
    app.use(express.json());
    
    // Middleware para simular usuario autenticado
    app.use((req, res, next) => {
      req.usuario = {
        id: "507f1f77bcf86cd799439999",
        nombre: "Usuario Test",
        email: "test@example.com",
        tipo: "ADMIN"
      };
      next();
    });

    // Rutas sin autenticación para testing
    app.post("/pedidos", (req, res, next) => PedidoController.crearPedido(req, res, next));
    app.get("/pedidos/:id", (req, res, next) => PedidoController.obtenerPedido(req, res, next));
    app.patch("/pedidos/:id", (req, res, next) => PedidoController.actualizarEstadoPedido(req, res, next));
    
    // Error handler
    app.use((err, req, res, next) => {
      res.status(err.status || 500).json({ error: err.message });
    });
  });

  // ---------- TEST 1: creación exitosa ----------
  it("debe crear un pedido correctamente y retornar 201", async () => {
    const pedidoCreado = {
      data: {
        id: "507f1f77bcf86cd799439011",
        comprador: {
          id: "507f1f77bcf86cd799439012",
          nombre: "Juan Pérez"
        },
        items: [{
          producto: {
            id: "507f1f77bcf86cd799439013",
            titulo: "Laptop",
            precio: 1000
          },
          cantidad: 1,
          precioUnitario: 1000
        }],
        total: 1000,
        estado: EstadoPedido.PENDIENTE,
        moneda: "USD",
        direccionEntrega: {
          calle: "Av. Principal",
          altura: 123,
          ciudad: "Buenos Aires",
          codigoPostal: "1000"
        }
      },
      status: 201
    };

    mockPedidoService.crearPedido.mockResolvedValue(pedidoCreado);

    const response = await request(app)
      .post("/pedidos")
      .send({
        comprador: "507f1f77bcf86cd799439012",
        items: [{ productoId: "507f1f77bcf86cd799439013", cantidad: 1 }],
        moneda: "USD",
        direccionEntrega: {
          calle: "Av. Principal",
          altura: 123,
          ciudad: "Buenos Aires",
          codigoPostal: "1000"
        }
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      id: "507f1f77bcf86cd799439011",
      total: 1000,
      estado: EstadoPedido.PENDIENTE
    });
    expect(mockPedidoService.crearPedido).toHaveBeenCalled();
  });

  // ---------- TEST 2: producto inexistente ----------
  it("debe retornar 404 si el producto no existe", async () => {
    const error = new ProductoNotFound("Producto no encontrado");
    error.status = 404;
    mockPedidoService.crearPedido.mockRejectedValue(error);

    const response = await request(app)
      .post("/pedidos")
      .send({
        comprador: "507f1f77bcf86cd799439012",
        items: [{ productoId: "999999999999999999999999", cantidad: 1 }],
        moneda: "USD",
        direccionEntrega: {
          calle: "Av. Principal",
          altura: 123,
          ciudad: "Buenos Aires",
          codigoPostal: "1000"
        }
      });

    expect(response.status).toBe(404);
  });

  // ---------- TEST 3: obtener pedido por ID ----------
  it("debe retornar un pedido existente por ID con status 200", async () => {
    const pedido = {
      data: {
        id: "507f1f77bcf86cd799439011",
        comprador: { nombre: "Juan Pérez" },
        total: 1000,
        estado: EstadoPedido.PENDIENTE
      }
    };

    mockPedidoService.obtenerPedido.mockResolvedValue(pedido);

    const response = await request(app)
      .get("/pedidos/507f1f77bcf86cd799439011");

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      id: "507f1f77bcf86cd799439011",
      total: 1000
    });
    expect(mockPedidoService.obtenerPedido).toHaveBeenCalledWith("507f1f77bcf86cd799439011");
  });

  // ---------- TEST 4: pedido no encontrado ----------
  it("debe retornar 404 si no encuentra el pedido", async () => {
    const error = new PedidoNotFound("Pedido no encontrado");
    error.status = 404;
    mockPedidoService.obtenerPedido.mockRejectedValue(error);

    const response = await request(app)
      .get("/pedidos/507f1f77bcf86cd799439011");

    expect(response.status).toBe(404);
  });

  // ---------- TEST 5: actualización de estado válida ----------
  it("debe actualizar el estado del pedido correctamente y retornar 200", async () => {
    const pedidoActualizado = {
      data: {
        id: "507f1f77bcf86cd799439011",
        estado: EstadoPedido.CONFIRMADO,
        comprador: { nombre: "Juan Pérez" }
      },
      status: 200
    };

    mockPedidoService.actualizarEstadoPedido.mockResolvedValue(pedidoActualizado);

    const response = await request(app)
      .patch("/pedidos/507f1f77bcf86cd799439011")
      .send({
        estado: EstadoPedido.CONFIRMADO
      });

    expect(response.status).toBe(200);
    expect(response.body.estado).toBe(EstadoPedido.CONFIRMADO);
    expect(mockPedidoService.actualizarEstadoPedido).toHaveBeenCalledWith(
      "507f1f77bcf86cd799439011",
      EstadoPedido.CONFIRMADO,
      {
        id: "507f1f77bcf86cd799439999",
        nombre: "Usuario Test",
        email: "test@example.com",
        tipo: "ADMIN"
      },
      "Estado actualizado por Usuario Test"
    );
  });

  // ---------- TEST 6: transición inválida ----------
  it("debe retornar 400 si la transición de estado es inválida", async () => {
    const error = new PedidoTransicionInvalidaError("Transición de estado no válida");
    error.status = 400;
    mockPedidoService.actualizarEstadoPedido.mockRejectedValue(error);

    const response = await request(app)
      .patch("/pedidos/507f1f77bcf86cd799439011")
      .send({
        estado: EstadoPedido.PENDIENTE
      });

    expect(response.status).toBe(400);
  });
});