/*import ItemPedido from '../../../main/domain/ItemPedido.js';

describe('ItemPedido', () => {
  let productoMock;
  let vendedor;
  let itemPedido;

  beforeEach(() => {
    vendedor = { nombre: 'Leo' };
    productoMock = {
      vendedor,
      estaDisponible: jest.fn(),
    };
    itemPedido = new ItemPedido(productoMock, 3, 2000);
  });

  describe('constructor', () => {
    test('inicializa correctamente todas las propiedades', () => {
      expect(itemPedido.producto).toBe(productoMock);
      expect(itemPedido.cantidad).toBe(3);
      expect(itemPedido.precioUnitario).toBe(2000);
    });

    test('lanza error si cantidad es negativa', () => {
      expect(() => new ItemPedido(productoMock, -1, 200)).toThrow();
    });

    test('lanza error si precioUnitario es negativo', () => {
      expect(() => new ItemPedido(productoMock, 2, -100)).toThrow();
    });

    test('lanza error si cantidad no es número', () => {
      expect(() => new ItemPedido(productoMock, 'tres', 100)).toThrow();
    });

    test('lanza error si precioUnitario no es número', () => {
      expect(() => new ItemPedido(productoMock, 3, 'abc')).toThrow();
    });

    test('no lanza error con valores límite válidos (0 cantidad o 0 precio)', () => {
      expect(() => new ItemPedido(productoMock, 0, 0)).not.toThrow();
    });
  });

  describe('subtotal', () => {
    test('calcula correctamente el subtotal', () => {
      expect(itemPedido.subtotal()).toBe(6000);
    });

    test('subtotal es 0 si cantidad es 0', () => {
      itemPedido.cantidad = 0;
      expect(itemPedido.subtotal()).toBe(0);
    });

    test('subtotal puede ser negativo si precioUnitario es negativo (caso extremo)', () => {
      itemPedido.precioUnitario = -100;
      expect(itemPedido.subtotal()).toBe(-300);
    });

    test('subtotal se recalcula correctamente al cambiar cantidad o precio', () => {
      itemPedido.cantidad = 5;
      itemPedido.precioUnitario = 50;
      expect(itemPedido.subtotal()).toBe(250);
    });
  });

  describe('stockSuficiente', () => {
    test('devuelve true si el producto tiene suficiente stock', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      expect(itemPedido.stockSuficiente()).toBe(true);
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(3);
    });

    test('devuelve false si el producto no tiene suficiente stock', () => {
      productoMock.estaDisponible.mockReturnValue(false);
      expect(itemPedido.stockSuficiente()).toBe(false);
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(3);
    });

    test('llama una sola vez a estaDisponible', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      itemPedido.stockSuficiente();
      expect(productoMock.estaDisponible).toHaveBeenCalledTimes(1);
    });
  });

  describe('obtenerVendedor', () => {
    test('devuelve el vendedor del producto', () => {
      expect(itemPedido.obtenerVendedor()).toBe(vendedor);
    });

    test('devuelve undefined si el producto no tiene vendedor', () => {
      const sinVendedor = new ItemPedido({ vendedor: undefined, estaDisponible: jest.fn() }, 1, 100);
      expect(sinVendedor.obtenerVendedor()).toBeUndefined();
    });

    test('devuelve una referencia al mismo objeto vendedor', () => {
      const v = { nombre: 'Astrid' };
      const p = { vendedor: v, estaDisponible: jest.fn() };
      const item = new ItemPedido(p, 2, 50);
      expect(item.obtenerVendedor()).toBe(v);
    });
  });
});
*/

import ItemPedido from '../../../main/domain/ItemPedido.js';

describe('ItemPedido', () => {
  let productoMock;
  let vendedorMock;
  let itemPedido;

  beforeEach(() => {
    jest.clearAllMocks();
    
    vendedorMock = {
      id: 1,
      nombre: 'Vendedor Test',
      email: 'vendedor@test.com'
    };

    productoMock = {
      id: 1,
      titulo: 'Producto Test',
      precio: 1000,
      stock: 20,
      vendedor: vendedorMock,
      estaDisponible: jest.fn(),
      aumentarCantidadVendidas: jest.fn()
    };

    itemPedido = new ItemPedido(productoMock, 5, 1000);
  });

  describe('constructor', () => {
    it('debe crear un item con todos los campos correctamente inicializados', () => {
      expect(itemPedido.producto).toBe(productoMock);
      expect(itemPedido.cantidad).toBe(5);
      expect(itemPedido.precioUnitario).toBe(1000);
    });

    it('debe crear un item con los valores mínimos válidos (0)', () => {
      const minItem = new ItemPedido(productoMock, 0, 0);
      expect(minItem.cantidad).toBe(0);
      expect(minItem.precioUnitario).toBe(0);
    });

    it('debe crear un item con cantidad = 1', () => {
      const singleItem = new ItemPedido(productoMock, 1, 500);
      expect(singleItem.cantidad).toBe(1);
      expect(singleItem.precioUnitario).toBe(500);
    });

    it('debe crear un item con una gran cantidad', () => {
      const largeItem = new ItemPedido(productoMock, 1000, 50);
      expect(largeItem.cantidad).toBe(1000);
    });

    it('debe crear un item con precio decimal', () => {
      const decimalItem = new ItemPedido(productoMock, 2, 99.99);
      expect(decimalItem.precioUnitario).toBe(99.99);
    });

    it('debe crear un item con cantidad decimal', () => {
      const decimalItem = new ItemPedido(productoMock, 2.5, 100);
      expect(decimalItem.cantidad).toBe(2.5);
    });
  });

  describe('errores de validación', () => {
    it('debe tirar error si cantidad es negativa', () => {
      expect(() => new ItemPedido(productoMock, -1, 100)).toThrow();
    });

    it('debe tirar error si cantidad es -10', () => {
      expect(() => new ItemPedido(productoMock, -10, 100)).toThrow();
    });

    it('debe tirar error si precioUnitario es negativo', () => {
      expect(() => new ItemPedido(productoMock, 5, -100)).toThrow();
    });

    it('debe tirar error si precioUnitario es -1', () => {
      expect(() => new ItemPedido(productoMock, 5, -1)).toThrow();
    });

    it('debe tirar error si cantidad no es un número (string)', () => {
      expect(() => new ItemPedido(productoMock, 'cinco', 100)).toThrow();
    });

    it('debe tirar error si cantidad no es un número (null)', () => {
      expect(() => new ItemPedido(productoMock, null, 100)).toThrow();
    });

    it('debe tirar error si cantidad no es un número (undefined)', () => {
      expect(() => new ItemPedido(productoMock, undefined, 100)).toThrow();
    });

    it('debe tirar error si precioUnitario no es un número (string)', () => {
      expect(() => new ItemPedido(productoMock, 5, 'cien')).toThrow();
    });

    it('debe tirar error si precioUnitario no es un número (null)', () => {
      expect(() => new ItemPedido(productoMock, 5, null)).toThrow();
    });

    it('debe tirar error si precioUnitario no es un número (NaN)', () => {
      expect(() => new ItemPedido(productoMock, 5, NaN)).toThrow();
    });

    it('debe tirar error si cantidad no es un número (NaN)', () => {
      expect(() => new ItemPedido(productoMock, NaN, 100)).toThrow();
    });

    it('debe tirar error si tanto cantidad como precioUnitario son negativos', () => {
      expect(() => new ItemPedido(productoMock, -5, -100)).toThrow();
    });
  });

  describe('subtotal', () => {
    it('debe calcular el subtotal correctamente', () => {
      expect(itemPedido.subtotal()).toBe(5000);
    });

    it('debe retornar 0 cuando la cantidad es 0', () => {
      const zeroItem = new ItemPedido(productoMock, 0, 1000);
      expect(zeroItem.subtotal()).toBe(0);
    });

    it('debe retornar 0 cuando el precioUnitario es 0', () => {
      const freeItem = new ItemPedido(productoMock, 5, 0);
      expect(freeItem.subtotal()).toBe(0);
    });

    it('debe retornar 0 cuando tanto cantidad como precioUnitario son 0', () => {
      const emptyItem = new ItemPedido(productoMock, 0, 0);
      expect(emptyItem.subtotal()).toBe(0);
    });

    it('debe calcular el subtotal cuando la cantidad es 1', () => {
      const singleItem = new ItemPedido(productoMock, 1, 500);
      expect(singleItem.subtotal()).toBe(500);
    });

    it('debe calcular el subtotal cuando el precioUnitario es decimal', () => {
      const decimalItem = new ItemPedido(productoMock, 3, 99.99);
      expect(decimalItem.subtotal()).toBeCloseTo(299.97, 2);
    });

    it('debe calcular el subtotal cuando la cantidad es grande', () => {
      const largeItem = new ItemPedido(productoMock, 100, 50);
      expect(largeItem.subtotal()).toBe(5000);
    });

    it('debe recalcular cuando la cantidad cambia', () => {
      expect(itemPedido.subtotal()).toBe(5000);
      itemPedido.cantidad = 10;
      expect(itemPedido.subtotal()).toBe(10000);
    });

    it('debe recalcular cuando el precioUnitario cambia', () => {
      expect(itemPedido.subtotal()).toBe(5000);
      itemPedido.precioUnitario = 2000;
      expect(itemPedido.subtotal()).toBe(10000);
    });

    it('debe manejar múltiples llamadas a subtotal sin efectos secundarios', () => {
      const result1 = itemPedido.subtotal();
      const result2 = itemPedido.subtotal();
      const result3 = itemPedido.subtotal();
      expect(result1).toBe(result2);
      expect(result2).toBe(result3);
      expect(result1).toBe(5000);
    });

    it('debe calcular el subtotal cuando la cantidad es decimal', () => {
      const decimalItem = new ItemPedido(productoMock, 2.5, 100);
      expect(decimalItem.subtotal()).toBe(250);
    });
  });

  describe('stockSuficiente', () => {
    it('debe retornar true cuando el producto tiene stock suficiente', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      const result = itemPedido.stockSuficiente();
      
      expect(result).toBe(true);
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(5);
      expect(productoMock.estaDisponible).toHaveBeenCalledTimes(1);
    });

    it('debe retornar false cuando el producto tiene stock insuficiente', () => {
      productoMock.estaDisponible.mockReturnValue(false);
      const result = itemPedido.stockSuficiente();
      
      expect(result).toBe(false);
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(5);
    });

    it('debe llamar a estaDisponible con la cantidad correcta', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      itemPedido.stockSuficiente();
      
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(5);
    });

    it('debe llamar a estaDisponible exactamente una vez por invocación', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      itemPedido.stockSuficiente();
      
      expect(productoMock.estaDisponible).toHaveBeenCalledTimes(1);
    });

    it('debe manejar la verificación de stock para cantidad = 0', () => {
      const zeroItem = new ItemPedido(productoMock, 0, 1000);
      productoMock.estaDisponible.mockReturnValue(true);
      
      expect(zeroItem.stockSuficiente()).toBe(true);
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(0);
    });

    it('debe manejar la verificación de stock para cantidad = 1', () => {
      const singleItem = new ItemPedido(productoMock, 1, 1000);
      productoMock.estaDisponible.mockReturnValue(true);
      
      expect(singleItem.stockSuficiente()).toBe(true);
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(1);
    });

    it('debe manejar múltiples verificaciones consecutivas de stock', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      
      itemPedido.stockSuficiente();
      itemPedido.stockSuficiente();
      itemPedido.stockSuficiente();
      
      expect(productoMock.estaDisponible).toHaveBeenCalledTimes(3);
    });

    it('debe manejar el cambio de disponibilidad de stock entre llamadas', () => {
      productoMock.estaDisponible
        .mockReturnValueOnce(true)
        .mockReturnValueOnce(false);
      
      expect(itemPedido.stockSuficiente()).toBe(true);
      expect(itemPedido.stockSuficiente()).toBe(false);
    });

    it('debe manejar cantidades grandes', () => {
      const largeItem = new ItemPedido(productoMock, 1000, 50);
      productoMock.estaDisponible.mockReturnValue(false);
      
      expect(largeItem.stockSuficiente()).toBe(false);
      expect(productoMock.estaDisponible).toHaveBeenCalledWith(1000);
    });
  });

  describe('obtenerVendedor', () => {
    it('debe retornar el vendedor del producto', () => {
      const vendedor = itemPedido.obtenerVendedor();
      expect(vendedor).toBe(vendedorMock);
    });

    it('debe retornar el vendedor con todas las propiedades', () => {
      const vendedor = itemPedido.obtenerVendedor();
      expect(vendedor.id).toBe(1);
      expect(vendedor.nombre).toBe('Vendedor Test');
      expect(vendedor.email).toBe('vendedor@test.com');
    });

    it('debe retornar la misma referencia del vendedor en múltiples llamadas', () => {
      const vendedor1 = itemPedido.obtenerVendedor();
      const vendedor2 = itemPedido.obtenerVendedor();
      expect(vendedor1).toBe(vendedor2);
    });

    it('debe retornar undefined cuando el producto no tiene vendedor', () => {
      const noVendorProduct = { ...productoMock, vendedor: undefined };
      const item = new ItemPedido(noVendorProduct, 1, 100);
      expect(item.obtenerVendedor()).toBeUndefined();
    });

    it('debe retornar null cuando el vendedor del producto es null', () => {
      const nullVendorProduct = { ...productoMock, vendedor: null };
      const item = new ItemPedido(nullVendorProduct, 1, 100);
      expect(item.obtenerVendedor()).toBeNull();
    });

    it('debe retornar el objeto vendedor incluso si cambia en el producto', () => {
      const newVendor = { id: 2, nombre: 'Nuevo Vendedor' };
      productoMock.vendedor = newVendor;
      expect(itemPedido.obtenerVendedor()).toBe(newVendor);
    });

    it('no debe llamar a ningún método del producto', () => {
      itemPedido.obtenerVendedor();
      expect(productoMock.estaDisponible).not.toHaveBeenCalled();
      expect(productoMock.aumentarCantidadVendidas).not.toHaveBeenCalled();
    });
  });

  describe('vender', () => {
    it('debe llamar a aumentarCantidadVendidas en el producto', () => {
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      itemPedido.vender();
      
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledWith(5);
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledTimes(1);
    });

    it('debe llamar a aumentarCantidadVendidas con la cantidad correcta', () => {
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      itemPedido.vender();
      
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledWith(5);
    });

    it('debe manejar vender para cantidad = 1', () => {
      const singleItem = new ItemPedido(productoMock, 1, 1000);
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      
      singleItem.vender();
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledWith(1);
    });

    it('debe manejar vender para cantidad grande', () => {
      const largeItem = new ItemPedido(productoMock, 100, 50);
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      
      largeItem.vender();
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledWith(100);
    });

    it('debe retornar el resultado de aumentarCantidadVendidas', () => {
      const expectedResult = { success: true };
      productoMock.aumentarCantidadVendidas.mockReturnValue(expectedResult);
      
      const result = itemPedido.vender();
      expect(result).toBe(expectedResult);
    });

    it('debe manejar múltiples llamadas a vender', () => {
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      
      itemPedido.vender();
      itemPedido.vender();
      itemPedido.vender();
      
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledTimes(3);
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledWith(5);
    });

    it('debe manejar vender cuando la cantidad es 0', () => {
      const zeroItem = new ItemPedido(productoMock, 0, 1000);
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      
      zeroItem.vender();
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledWith(0);
    });

    it('debe retornar undefined cuando aumentarCantidadVendidas retorna undefined', () => {
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      const result = itemPedido.vender();
      expect(result).toBeUndefined();
    });
  });

  describe('validación de esquema', () => {
    it('debe tener una propiedad estática schema', () => {
      expect(ItemPedido.schema).toBeDefined();
      expect(typeof ItemPedido.schema.safeParse).toBe('function');
    });

    it('debe validar datos válidos a través del esquema', () => {
      const validData = {
        cantidad: 5,
        precioUnitario: 1000
      };
      const result = ItemPedido.schema.safeParse(validData);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(validData);
    });

    it('debe rechazar cantidad negativa a través del esquema', () => {
      const invalidData = {
        cantidad: -1,
        precioUnitario: 100
      };
      const result = ItemPedido.schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('debe rechazar precioUnitario negativo a través del esquema', () => {
      const invalidData = {
        cantidad: 5,
        precioUnitario: -100
      };
      const result = ItemPedido.schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('debe aceptar valores 0 a través del esquema', () => {
      const validData = {
        cantidad: 0,
        precioUnitario: 0
      };
      const result = ItemPedido.schema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('debe rechazar valores string a través del esquema', () => {
      const invalidData = {
        cantidad: 'cinco',
        precioUnitario: 100
      };
      const result = ItemPedido.schema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('escenarios de integración', () => {
    it('debe manejar el flujo completo de compra', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      
      // Verificar stock
      expect(itemPedido.stockSuficiente()).toBe(true);
      
      // Calcular subtotal
      expect(itemPedido.subtotal()).toBe(5000);
      
      // Obtener vendedor
      expect(itemPedido.obtenerVendedor()).toBe(vendedorMock);
      
      // Completar venta
      itemPedido.vender();
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalledWith(5);
    });

    it('debe manejar escenario de stock insuficiente', () => {
      productoMock.estaDisponible.mockReturnValue(false);
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      
      // Verificar que el stock es insuficiente
      expect(itemPedido.stockSuficiente()).toBe(false);
      
      // Pero vender aún puede ser llamado
      itemPedido.vender();
      expect(productoMock.aumentarCantidadVendidas).toHaveBeenCalled();
    });

    it('debe mantener el estado del ítem a través de las operaciones', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);
      
      const cantidad = itemPedido.cantidad;
      const precio = itemPedido.precioUnitario;
      const producto = itemPedido.producto;
      
      itemPedido.stockSuficiente();
      itemPedido.subtotal();
      itemPedido.vender();
      
      expect(itemPedido.cantidad).toBe(cantidad);
      expect(itemPedido.precioUnitario).toBe(precio);
      expect(itemPedido.producto).toBe(producto);
    });

    it('debe manejar múltiples ítems del mismo producto', () => {
      const item1 = new ItemPedido(productoMock, 3, 1000);
      const item2 = new ItemPedido(productoMock, 5, 1000);
      
      expect(item1.producto).toBe(item2.producto);
      expect(item1.obtenerVendedor()).toBe(item2.obtenerVendedor());
      expect(item1.subtotal()).toBe(3000);
      expect(item2.subtotal()).toBe(5000);
    });

    it('debe manejar ítems con diferentes precios para el mismo producto', () => {
      const item1 = new ItemPedido(productoMock, 5, 1000);
      const item2 = new ItemPedido(productoMock, 5, 1200);
      
      expect(item1.subtotal()).toBe(5000);
      expect(item2.subtotal()).toBe(6000);
    });
  });

  describe('casos limites', () => {
    it('debe manejar números muy grandes', () => {
      const largeItem = new ItemPedido(productoMock, 1000000, 1000000);
      expect(largeItem.subtotal()).toBe(1000000000000);
    });

    it('debe manejar números decimales muy pequeños', () => {
      const smallItem = new ItemPedido(productoMock, 0.01, 0.01);
      expect(smallItem.subtotal()).toBeCloseTo(0.0001, 4);
    });

    it('debe preservar las propiedades del ítem después de múltiples llamadas a métodos', () => {
      productoMock.estaDisponible.mockReturnValue(true);
      productoMock.aumentarCantidadVendidas.mockReturnValue(undefined);

      const originalCantidad = itemPedido.cantidad;
      const originalPrecio = itemPedido.precioUnitario;

      itemPedido.subtotal();
      itemPedido.stockSuficiente();
      itemPedido.obtenerVendedor();
      itemPedido.vender();

      expect(itemPedido.cantidad).toBe(originalCantidad);
      expect(itemPedido.precioUnitario).toBe(originalPrecio);
    });

    it('debe manejar producto con propiedades mínimas', () => {
      const minimalProducto = {
        vendedor: { nombre: 'Min' },
        estaDisponible: jest.fn().mockReturnValue(true),
        aumentarCantidadVendidas: jest.fn()
      };

      const item = new ItemPedido(minimalProducto, 1, 100);
      
      expect(item.subtotal()).toBe(100);
      expect(item.stockSuficiente()).toBe(true);
      expect(item.obtenerVendedor()).toEqual({ nombre: 'Min' });
    });
  });

  describe('manejo de errores', () => {
    it('debe preservar la integridad de los datos en caso de fallo de validación', () => {
      expect(() => new ItemPedido(productoMock, -5, 100)).toThrow();
      // El itemPedido original debería permanecer sin cambios
      expect(itemPedido.cantidad).toBe(5);
      expect(itemPedido.precioUnitario).toBe(1000);
    });

    it('debe tirar error con la estructura de objeto de error apropiada', () => {
      try {
        new ItemPedido(productoMock, -1, 100);
        fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
        expect(error.issues).toBeDefined(); // Zod error structure
      }
    });

    it('debe tirar error para ambos parámetros inválidos', () => {
      expect(() => new ItemPedido(productoMock, -5, -100)).toThrow();
    });

    it('no debe tirar error para valores límite válidos', () => {
      expect(() => new ItemPedido(productoMock, 0.0001, 0.0001)).not.toThrow();
    });
  });
});