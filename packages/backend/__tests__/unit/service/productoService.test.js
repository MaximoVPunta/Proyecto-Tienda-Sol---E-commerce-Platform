/*import { jest } from "@jest/globals";
import Producto from "../../../main/domain/Producto.js";
import ApiError, { ProductoNotFound } from "../../../main/errors/ApiError.js";
import { ProductoService } from "../../../main/services/productoService.js";

// Mock del repositorio
const mockProductosRepo = {
  crearProducto: jest.fn(),
  buscarProductoPorId: jest.fn(),
  obtenerTodosProductos: jest.fn(),
  listarProductosPorVendedor: jest.fn(),
};

// Mock de la clase Producto
jest.mock("../../../main/domain/Producto.js", () => {
  return jest.fn().mockImplementation((vendedor, titulo, descripcion, categorias, precio, moneda, stock, fotos, activo) => ({
    vendedor,
    titulo,
    descripcion,
    categorias,
    precio,
    moneda,
    stock,
    fotos,
    activo,
  }));
});

describe("ProductoService", () => {
  let productoService;

  beforeEach(() => {
    jest.clearAllMocks();
    productoService = new ProductoService(mockProductosRepo);
  });

  describe("crearProducto", () => {
    test("debería crear un producto correctamente con todas las propiedades", async () => {
      const input = {
        vendedor: "v1",
        titulo: "Producto1",
        descripcion: "Desc",
        categorias: ["cat1"],
        precio: 100,
        moneda: "USD",
        stock: 5,
        fotos: ["foto1.jpg"]
      };

      const productoMock = { ...input, activo: true };
      mockProductosRepo.crearProducto.mockReturnValue(productoMock);

      const resultado = await productoService.crearProducto(input);

      expect(Producto).toHaveBeenCalledWith(
        input.vendedor,
        input.titulo,
        input.descripcion,
        input.categorias,
        input.precio,
        input.moneda,
        input.stock,
        input.fotos,
        true
      );

      expect(mockProductosRepo.crearProducto).toHaveBeenCalledWith(productoMock);
      expect(resultado).toEqual(productoMock);
    });

    test("debería crear un producto con valores por defecto si no se envían categorias o fotos", async () => {
      const input = {
        vendedor: "v2",
        titulo: "Producto2",
        descripcion: "Desc2",
        precio: 200,
        moneda: "ARS",
        stock: 10
      };

      const productoMock = { ...input, categorias: [], fotos: [], activo: true };
      mockProductosRepo.crearProducto.mockReturnValue(productoMock);

      const resultado = await productoService.crearProducto(input);

      expect(Producto).toHaveBeenCalledWith(
        input.vendedor,
        input.titulo,
        input.descripcion,
        [],
        input.precio,
        input.moneda,
        input.stock,
        [],
        true
      );

      expect(resultado).toEqual(productoMock);
    });

    test("debería rechazar con ApiError si hay error al crear", async () => {
      mockProductosRepo.crearProducto.mockImplementation(() => { throw new Error("Fail"); });
      const input = { vendedor: "v1", titulo: "Producto1" };

      await expect(productoService.crearProducto(input))
        .rejects
        .toThrow(ApiError);
    });
  });

  describe("obtenerProducto", () => {
    test("debería devolver un producto existente", async () => {
      const producto = { id: "p1", titulo: "Producto1" };
      mockProductosRepo.buscarProductoPorId.mockReturnValue(producto);

      const resultado = await productoService.obtenerProducto("p1");

      expect(mockProductosRepo.buscarProductoPorId).toHaveBeenCalledWith("p1");
      expect(resultado).toEqual(producto);
    });

    test("debería rechazar con ProductoNotFound si no existe", async () => {
      mockProductosRepo.buscarProductoPorId.mockReturnValue(null);

      await expect(productoService.obtenerProducto("p2"))
        .rejects
        .toBeInstanceOf(ProductoNotFound);
    });

    test("debería rechazar con ApiError si el repositorio lanza otro error", async () => {
      mockProductosRepo.buscarProductoPorId.mockImplementation(() => { throw new Error("Fail"); });

      await expect(productoService.obtenerProducto("p3"))
        .rejects
        .toThrow(ApiError);
    });
  });

  describe("listarProductos", () => {
    test("debería listar todos los productos correctamente", async () => {
      const productos = [{ titulo: "A" }, { titulo: "B" }];
      mockProductosRepo.obtenerTodosProductos.mockReturnValue(productos);

      const resultado = await productoService.listarProductos();

      expect(mockProductosRepo.obtenerTodosProductos).toHaveBeenCalled();
      expect(resultado).toEqual(productos);
    });

    test("debería rechazar con ApiError si hay error en el repositorio", async () => {
      mockProductosRepo.obtenerTodosProductos.mockImplementation(() => { throw new Error("Fail"); });

      await expect(productoService.listarProductos())
        .rejects
        .toThrow(ApiError);
    });
  });

  describe("listarProductosPorVendedor", () => {
    test("debería listar productos de un vendedor específico", async () => {
      const productos = [{ titulo: "A" }];
      mockProductosRepo.listarProductosPorVendedor.mockReturnValue(productos);

      const resultado = await productoService.listarProductosPorVendedor("v1");

      expect(mockProductosRepo.listarProductosPorVendedor).toHaveBeenCalledWith("v1");
      expect(resultado).toEqual(productos);
    });

    test("debería rechazar con ApiError si hay error en el repositorio", async () => {
      mockProductosRepo.listarProductosPorVendedor.mockImplementation(() => { throw new Error("Fail"); });

      await expect(productoService.listarProductosPorVendedor("v1"))
        .rejects
        .toThrow(ApiError);
    });
  });


  test("eliminar: debería rechazar con ProductoNotFound si el repositorio no encuentra el producto", async () => {
    mockProductosRepo.eliminar.mockReturnValue(null);
    await expect(productoService.eliminar(999)).rejects.toBeInstanceOf(ProductoNotFound);
  });

  test("crearProducto: si el repo lanza error, el service debe rechazar con ApiError (comportamiento de fallback)", async () => {
    mockProductosRepo.crearProducto.mockImplementation(() => { throw new Error("DB fail"); });
    await expect(productoService.crearProducto({ vendedor: "v", titulo: "t" })).rejects.toThrow();
  });

});
*/

import { jest } from "@jest/globals";
import { ProductoService } from "../../../main/services/productoService.js";
import { ProductoNotFound, ValidationError } from "../../../main/errors/ApiError.js";
import Producto from "../../../main/domain/Producto.js";
import categoriaService from "../../../main/services/categoriaService.js";

// Mock del repositorio
jest.mock("../../../main/repository/productoRepository.js", () => ({
  default: {}
}));

// Mock de categoriaService
jest.mock("../../../main/services/categoriaService.js");

// Mock de Producto
jest.mock("../../../main/domain/Producto.js");

describe("ProductoService", () => {
  let productoService;
  let mockProductosRepo;

  beforeEach(() => {
    jest.clearAllMocks();

    mockProductosRepo = {
      crearProducto: jest.fn(),
      buscarProductoPorId: jest.fn(),
      findByPage: jest.fn(),
      contarTodos: jest.fn(),
      listarProductosPorVendedor: jest.fn(),
      actualizar: jest.fn(),
      eliminar: jest.fn()
    };

    
    categoriaService.crearMultiples = jest.fn().mockImplementation((categorias) => {
      return Promise.resolve(
        categorias.map(cat => ({ nombre: cat }))
      );
    });

    Producto.mockImplementation((vendedor, titulo, descripcion, categorias, precio, moneda, stock, fotos, activo) => ({
      vendedor,
      titulo,
      descripcion,
      categorias,
      precio,
      moneda,
      stock,
      fotos,
      activo
    }));

    productoService = new ProductoService(mockProductosRepo);
  });

  describe("constructor", () => {
    it("debe crear el servicio con la instancia del repositorio", () => {
      expect(productoService.productosRepository).toBe(mockProductosRepo);
    });
  });

  describe("crearProducto", () => {
    it("debería crear producto con datos completos", () => {
      const input = {
        vendedor: { id: 1, nombre: "Vendedor" },
        titulo: "Laptop HP",
        descripcion: "Laptop nueva",
        categorias: ["ELECTRONICA"],
        precio: 1000,
        moneda: "USD",
        stock: 10,
        fotos: ["foto1.jpg"]
      };

      const productoMock = { id: 1, ...input, activo: true };
      mockProductosRepo.crearProducto.mockResolvedValue(productoMock);

      return productoService.crearProducto(input)
        .then(resultado => {
          expect(Producto).toHaveBeenCalledWith(
            input.vendedor,
            input.titulo,
            input.descripcion,
            ["ELECTRONICA"],
            input.precio,
            input.moneda,
            input.stock,
            input.fotos,
            true
          );
          expect(mockProductosRepo.crearProducto).toHaveBeenCalled();
          expect(resultado).toEqual(productoMock);
        });
    });

    it("debería crear producto con categorias vacías por defecto", () => {
      const input = {
        vendedor: { id: 1 },
        titulo: "Producto",
        precio: 100,
        moneda: "ARS",
        stock: 5
      };

      mockProductosRepo.crearProducto.mockResolvedValue({ id: 2, ...input, categorias: [], fotos: [], activo: true });

      return productoService.crearProducto(input)
        .then(() => {
          expect(Producto).toHaveBeenCalledWith(
            input.vendedor,
            input.titulo,
            undefined,
            [],
            input.precio,
            input.moneda,
            input.stock,
            [],
            true
          );
        });
    });

    it("debería crear producto con fotos vacías por defecto", () => {
      const input = {
        vendedor: { id: 1 },
        titulo: "Producto",
        precio: 100,
        moneda: "ARS",
        stock: 5
      };

      mockProductosRepo.crearProducto.mockResolvedValue({ id: 3, activo: true });

      return productoService.crearProducto(input)
        .then(() => {
          const callArgs = Producto.mock.calls[Producto.mock.calls.length - 1];
          expect(callArgs[7]).toEqual([]);
        });
    });

    it("debería establecer activo en true por defecto", () => {
      const input = {
        vendedor: { id: 1 },
        titulo: "Producto",
        precio: 100,
        moneda: "ARS",
        stock: 5
      };

      mockProductosRepo.crearProducto.mockResolvedValue({});

      return productoService.crearProducto(input)
        .then(() => {
          const callArgs = Producto.mock.calls[Producto.mock.calls.length - 1];
          expect(callArgs[8]).toBe(true);
        });
    });

    it("debería tirar ValidationError cuando falta vendedor", () => {
      const input = {
        titulo: "Producto",
        precio: 100,
        moneda: "ARS"
      };

      expect(() => productoService.crearProducto(input))
        .toThrow(ValidationError);
      expect(() => productoService.crearProducto(input))
        .toThrow("Datos de producto incompletos");
    });

    it("debería tirar ValidationError cuando falta titulo", () => {
      const input = {
        vendedor: { id: 1 },
        precio: 100,
        moneda: "ARS"
      };

      expect(() => productoService.crearProducto(input))
        .toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando falta precio", () => {
      const input = {
        vendedor: { id: 1 },
        titulo: "Producto",
        moneda: "ARS"
      };

      expect(() => productoService.crearProducto(input))
        .toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando falta moneda", () => {
      const input = {
        vendedor: { id: 1 },
        titulo: "Producto",
        precio: 100
      };

      expect(() => productoService.crearProducto(input))
        .toThrow(ValidationError);
    });

    it("debería tirar ValidationError cuando faltan todos los campos requeridos", () => {
      const input = {};

      expect(() => productoService.crearProducto(input))
        .toThrow(ValidationError);
    });

    it("debería manejar errores del repositorio", () => {
      const input = {
        vendedor: { id: 1 },
        titulo: "Producto",
        precio: 100,
        moneda: "ARS"
      };

      const dbError = new Error("Database error");
      mockProductosRepo.crearProducto.mockRejectedValue(dbError);

      return productoService.crearProducto(input)
        .catch(error => {
          expect(error.message).toBe("Database error");
        });
    });
  });

  describe("obtenerProducto", () => {
    it("debería retornar producto cuando existe", async () => {
      const producto = { id: 1, titulo: "Laptop", precio: 1000 };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);

      const resultado = await productoService.obtenerProducto(1);

      expect(mockProductosRepo.buscarProductoPorId).toHaveBeenCalledWith(1);
      expect(resultado).toEqual(producto);
    });

    it("debería tirar ProductoNotFound cuando el producto no existe", async () => {
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(null);

      await expect(productoService.obtenerProducto(999))
        .rejects.toThrow(ProductoNotFound);
    });

    it("should throw ProductoNotFound when repository returns undefined", async () => {
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(undefined);

      await expect(productoService.obtenerProducto(888))
        .rejects.toThrow(ProductoNotFound);
    });

    it("should handle string id parameter", async () => {
      const producto = { id: "abc123", titulo: "Test" };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);

      const resultado = await productoService.obtenerProducto("abc123");

      expect(mockProductosRepo.buscarProductoPorId).toHaveBeenCalledWith("abc123");
      expect(resultado).toEqual(producto);
    });

    it("debería manejar errores del repositorio", async () => {
      const dbError = new Error("Database connection failed");
      mockProductosRepo.buscarProductoPorId.mockRejectedValue(dbError);

      await expect(productoService.obtenerProducto(1))
        .rejects.toThrow("Database connection failed");
    });
  });

  describe("listarPaginados", () => {
    it("debería listar productos con paginación", async () => {
      const productos = [
        { id: 1, titulo: "Producto A" },
        { id: 2, titulo: "Producto B" }
      ];
      mockProductosRepo.findByPage.mockResolvedValue(productos);
      mockProductosRepo.contarTodos.mockResolvedValue(2);

      const resultado = await productoService.listarPaginados(1, 10);

      expect(mockProductosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, null, null);
      expect(mockProductosRepo.contarTodos).toHaveBeenCalledWith({});
      expect(resultado.data).toEqual(productos);
      expect(resultado.pagina).toBe(1);
      expect(resultado.porPagina).toBe(10);
      expect(resultado.total).toBe(2);
      expect(resultado.totalPaginas).toBe(1);
    });

    it("debería calcular total de páginas correctamente", async () => {
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(25);

      const resultado = await productoService.listarPaginados(1, 10);

      expect(resultado.totalPaginas).toBe(3);
    });

    it("debería normalizar página negativa a 1", async () => {
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await productoService.listarPaginados(-5, 10);

      expect(mockProductosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, null, null);
      expect(resultado.pagina).toBe(1);
    });

    it("debería normalizar página cero a 1", async () => {
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await productoService.listarPaginados(0, 10);

      expect(resultado.pagina).toBe(1);
    });

    it("debería limitar el límite a 100", async () => {
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await productoService.listarPaginados(1, 500);

      expect(mockProductosRepo.findByPage).toHaveBeenCalledWith(1, 100, {}, null, null);
      expect(resultado.porPagina).toBe(100);
    });

    it("debería normalizar límite cero a 1", async () => {
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await productoService.listarPaginados(1, 0);

      expect(resultado.porPagina).toBe(1);
    });

    it("debería manejar parámetro filtros", async () => {
      const filtros = { activo: true, categoria: "ELECTRONICA" };
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      await productoService.listarPaginados(1, 10, filtros);

      expect(mockProductosRepo.findByPage).toHaveBeenCalledWith(1, 10, filtros, null, null);
      expect(mockProductosRepo.contarTodos).toHaveBeenCalledWith(filtros);
    });

    it("debería manejar parámetro ordenPrimario", async () => {
      const orden = { campo: "precio", direccion: "asc" };
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      await productoService.listarPaginados(1, 10, {}, orden);

      expect(mockProductosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, orden, null);
    });

    it("debería manejar parámetro ordenSecundario", async () => {
      const ordenPrimario = { campo: "precio", direccion: "asc" };
      const ordenSecundario = { campo: "titulo", direccion: "desc" };
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      await productoService.listarPaginados(1, 10, {}, ordenPrimario, ordenSecundario);

      expect(mockProductosRepo.findByPage).toHaveBeenCalledWith(1, 10, {}, ordenPrimario, ordenSecundario);
    });

    it("debería retornar datos vacíos cuando no se encuentran productos", async () => {
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await productoService.listarPaginados(1, 10);

      expect(resultado.data).toEqual([]);
      expect(resultado.total).toBe(0);
      expect(resultado.totalPaginas).toBe(0);
    });

    it("debería manejar parámetros page y limit como strings", async () => {
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      const resultado = await productoService.listarPaginados("3", "25");

      expect(resultado.pagina).toBe(3);
      expect(resultado.porPagina).toBe(25);
    });
  });

  describe("listarPorVendedor", () => {
    it("debería retornar productos para el vendedor", async () => {
      const productos = [
        { id: 1, titulo: "Producto 1", vendedor: { id: 5 } },
        { id: 2, titulo: "Producto 2", vendedor: { id: 5 } }
      ];
      mockProductosRepo.listarProductosPorVendedor.mockResolvedValue(productos);

      const resultado = await productoService.listarPorVendedor(5);

      expect(mockProductosRepo.listarProductosPorVendedor).toHaveBeenCalledWith(5);
      expect(resultado).toEqual(productos);
      expect(resultado).toHaveLength(2);
    });

    it("debería retornar array vacío cuando el vendedor no tiene productos", async () => {
      mockProductosRepo.listarProductosPorVendedor.mockResolvedValue([]);

      const resultado = await productoService.listarPorVendedor(999);

      expect(resultado).toEqual([]);
    });

    it("debería manejar parámetro vendedorId como string", async () => {
      mockProductosRepo.listarProductosPorVendedor.mockResolvedValue([]);

      await productoService.listarPorVendedor("vendor-abc");

      expect(mockProductosRepo.listarProductosPorVendedor).toHaveBeenCalledWith("vendor-abc");
    });

    it("debería manejar errores del repositorio", async () => {
      const dbError = new Error("Database error");
      mockProductosRepo.listarProductosPorVendedor.mockRejectedValue(dbError);

      await expect(productoService.listarPorVendedor(1))
        .rejects.toThrow("Database error");
    });
  });

  describe("actualizarProducto", () => {
    it("debería actualizar titulo del producto", async () => {
      const productoExistente = {
        id: 1,
        titulo: "Titulo viejo",
        precio: 100,
        stock: 10
      };
      const productoActualizado = { ...productoExistente, titulo: "Titulo nuevo" };

      mockProductosRepo.buscarProductoPorId.mockResolvedValue(productoExistente);
      mockProductosRepo.actualizar.mockResolvedValue(productoActualizado);

      const resultado = await productoService.actualizarProducto(1, { titulo: "Titulo nuevo" });

      expect(productoExistente.titulo).toBe("Titulo nuevo");
      expect(mockProductosRepo.actualizar).toHaveBeenCalledWith(productoExistente);
      expect(resultado).toEqual(productoActualizado);
    });

    it("debería actualizar descripcion del producto", async () => {
      const producto = { id: 1, descripcion: "Desc vieja" };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { descripcion: "Desc nueva" });

      expect(producto.descripcion).toBe("Desc nueva");
    });

    it("debería actualizar precio del producto", async () => {
      const producto = { id: 1, precio: 100 };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { precio: 150 });

      expect(producto.precio).toBe(150);
    });

    it("debería actualizar moneda del producto", async () => {
      const producto = { id: 1, moneda: "USD" };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { moneda: "ARS" });

      expect(producto.moneda).toBe("ARS");
    });

    it("debería actualizar stock del producto", async () => {
      const producto = { id: 1, stock: 10 };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { stock: 20 });

      expect(producto.stock).toBe(20);
    });

    it("debería actualizar categorias del producto", async () => {
      const producto = { id: 1, categorias: ["CAT1"] };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { categorias: ["CAT2", "CAT3"] });

      expect(producto.categorias).toEqual(["CAT2", "CAT3"]);
    });

    it("debería actualizar fotos del producto", async () => {
      const producto = { id: 1, fotos: ["foto1.jpg"] };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { fotos: ["foto2.jpg", "foto3.jpg"] });

      expect(producto.fotos).toEqual(["foto2.jpg", "foto3.jpg"]);
    });

    it("debería actualizar estado activo del producto", async () => {
      const producto = { id: 1, activo: true };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { activo: false });

      expect(producto.activo).toBe(false);
    });

    it("debería actualizar múltiples campos a la vez", async () => {
      const producto = { id: 1, titulo: "Viejo", precio: 100, stock: 10 };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, {
        titulo: "Nuevo",
        precio: 200,
        stock: 20
      });

      expect(producto.titulo).toBe("Nuevo");
      expect(producto.precio).toBe(200);
      expect(producto.stock).toBe(20);
    });

    it("no debería actualizar campos que no fueron proporcionados", async () => {
      const producto = { id: 1, titulo: "Original", precio: 100, stock: 10 };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      mockProductosRepo.actualizar.mockResolvedValue(producto);

      await productoService.actualizarProducto(1, { titulo: "Modificado" });

      expect(producto.titulo).toBe("Modificado");
      expect(producto.precio).toBe(100);
      expect(producto.stock).toBe(10);
    });

    it("debería tirar ProductoNotFound cuando el producto no existe", async () => {
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(null);

      await expect(productoService.actualizarProducto(999, { titulo: "Test" }))
        .rejects.toThrow(ProductoNotFound);
    });

    it("should throw ProductoNotFound when repository returns undefined", async () => {
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(undefined);

      await expect(productoService.actualizarProducto(888, { titulo: "Test" }))
        .rejects.toThrow(ProductoNotFound);
    });

    it("debería manejar errores del repositorio", async () => {
      const producto = { id: 1 };
      mockProductosRepo.buscarProductoPorId.mockResolvedValue(producto);
      
      const dbError = new Error("Update failed");
      mockProductosRepo.actualizar.mockRejectedValue(dbError);

      await expect(productoService.actualizarProducto(1, { titulo: "Test" }))
        .rejects.toThrow("Update failed");
    });
  });

  describe("eliminar", () => {
    it("debería eliminar producto cuando existe", async () => {
      const productoEliminado = { id: 1, titulo: "Producto", eliminado: true };
      mockProductosRepo.eliminar.mockResolvedValue(productoEliminado);

      const resultado = await productoService.eliminar(1);

      expect(mockProductosRepo.eliminar).toHaveBeenCalledWith(1);
      expect(resultado).toEqual(productoEliminado);
    });

    it("debería tirar ProductoNotFound cuando el producto no existe", async () => {
      mockProductosRepo.eliminar.mockResolvedValue(null);

      await expect(productoService.eliminar(999))
        .rejects.toThrow(ProductoNotFound);
    });

    it("should throw ProductoNotFound when repository returns undefined", async () => {
      mockProductosRepo.eliminar.mockResolvedValue(undefined);

      await expect(productoService.eliminar(888))
        .rejects.toThrow(ProductoNotFound);
    });

    it("debería tirar ProductoNotFound cuando el repositorio retorna false", async () => {
      mockProductosRepo.eliminar.mockResolvedValue(false);

      await expect(productoService.eliminar(777))
        .rejects.toThrow(ProductoNotFound);
    });

    it("should handle string id parameter", async () => {
      const producto = { id: "abc123", titulo: "Test" };
      mockProductosRepo.eliminar.mockResolvedValue(producto);

      const resultado = await productoService.eliminar("abc123");

      expect(mockProductosRepo.eliminar).toHaveBeenCalledWith("abc123");
      expect(resultado).toEqual(producto);
    });

    it("debería manejar errores del repositorio", async () => {
      const dbError = new Error("Cannot delete product");
      mockProductosRepo.eliminar.mockRejectedValue(dbError);

      await expect(productoService.eliminar(1))
        .rejects.toThrow("Cannot delete product");
    });
  });

  describe("integration scenarios", () => {
    it("debería manejar operaciones concurrentes correctamente", () => {
      const producto1 = {
        vendedor: { id: 1 },
        titulo: "Producto 1",
        precio: 100,
        moneda: "USD"
      };
      const producto2 = {
        vendedor: { id: 2 },
        titulo: "Producto 2",
        precio: 200,
        moneda: "ARS"
      };

      mockProductosRepo.crearProducto
        .mockResolvedValueOnce({ id: 1, ...producto1, activo: true })
        .mockResolvedValueOnce({ id: 2, ...producto2, activo: true });

      return Promise.all([
        productoService.crearProducto(producto1),
        productoService.crearProducto(producto2)
      ])
        .then(([result1, result2]) => {
          expect(result1.id).toBe(1);
          expect(result2.id).toBe(2);
        });
    });

    it("debería manejar operaciones de crear y listar juntas", () => {
      const newProduct = {
        vendedor: { id: 1 },
        titulo: "Nuevo Producto",
        precio: 100,
        moneda: "USD"
      };

      mockProductosRepo.crearProducto.mockResolvedValue({ id: 100, ...newProduct, activo: true });
      mockProductosRepo.findByPage.mockResolvedValue([]);
      mockProductosRepo.contarTodos.mockResolvedValue(0);

      return productoService.crearProducto(newProduct)
        .then(createResult => {
          expect(createResult.id).toBe(100);
          return productoService.listarPaginados(1, 10);
        })
        .then(listResult => {
          expect(listResult.data).toEqual([]);
        });
    });

    it("debería manejar actualización después de obtener", () => {
      const producto1 = { id: 1, titulo: "Original", precio: 100 };
      const producto2 = { id: 1, titulo: "Original", precio: 100 };
      mockProductosRepo.buscarProductoPorId
        .mockResolvedValueOnce(producto1)
        .mockResolvedValueOnce(producto2);
      mockProductosRepo.actualizar.mockResolvedValue({ id: 1, titulo: "Actualizado", precio: 100 });

      return productoService.obtenerProducto(1)
        .then(fetched => {
          expect(fetched.titulo).toBe("Original");
          return productoService.actualizarProducto(1, { titulo: "Actualizado" });
        })
        .then(updated => {
          expect(updated.titulo).toBe("Actualizado");
        });
    });
  });
});
