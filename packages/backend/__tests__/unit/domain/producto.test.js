/*
import Producto from '../../../main/domain/Producto.js';
import DomainError from '../../../main/errors/DomainError.js';

describe('Producto', () => {
  let producto;
  let vendedor;

  beforeEach(() => {
    vendedor = { nombre: 'Vero' };
    producto = new Producto(
      vendedor,
      'Auriculares',
      'Auriculares bluetooth',
      ['Electrónica', 'Audio'],
      2000,
      'ARS',
      10,
      ['foto1.jpg'],
      true
    );
  });

  describe('constructor', () => {
    test('inicializa correctamente todas las propiedades', () => {
      expect(producto.id).toBeNull();
      expect(producto.vendedor).toBe(vendedor);
      expect(producto.titulo).toBe('Auriculares');
      expect(producto.descripcion).toBe('Auriculares bluetooth');
      expect(producto.categorias).toEqual(['Electrónica', 'Audio']);
      expect(producto.precio).toBe(2000);
      expect(producto.moneda).toBe('ARS');
      expect(producto.stock).toBe(10);
      expect(producto.fotos).toEqual(['foto1.jpg']);
      expect(producto.activo).toBe(true);
    });

    test('permite crear un producto inactivo y con stock cero', () => {
      const prod = new Producto(vendedor, 'X', 'desc', [], 100, 'USD', 0, [], false);
      expect(prod.activo).toBe(false);
      expect(prod.stock).toBe(0);
      expect(prod.precio).toBe(100);
    });
  });

  describe('estaDisponible', () => {
    test('devuelve true si está activo y hay stock suficiente', () => {
      expect(producto.estaDisponible(5)).toBe(true);
    });

    test('devuelve false si está activo pero no hay stock suficiente', () => {
      expect(producto.estaDisponible(20)).toBe(false);
    });

    test('devuelve false si no está activo aunque haya stock suficiente', () => {
      producto.activo = false;
      expect(producto.estaDisponible(5)).toBe(false);
    });

    test('devuelve true si pide exactamente el stock disponible', () => {
      expect(producto.estaDisponible(10)).toBe(true);
    });

    test('devuelve false si pide más de lo disponible', () => {
      expect(producto.estaDisponible(11)).toBe(false);
    });

    test('devuelve false si la cantidad solicitada es 0 pero el producto está inactivo', () => {
      producto.activo = false;
      expect(producto.estaDisponible(0)).toBe(false);
    });

    test('devuelve true si la cantidad solicitada es 0 y está activo (caso límite)', () => {
      expect(producto.estaDisponible(0)).toBe(true);
    });
  });

 
  describe('reducirStock', () => {
    test('reduce el stock en la cantidad especificada', () => {
      producto.reducirStock(3);
      expect(producto.stock).toBe(7);
    });

    test('puede reducir stock a 0', () => {
      producto.reducirStock(10);
      expect(producto.stock).toBe(0);
    });

    test('lanza DomainError si se intenta reducir más de lo disponible', () => {
      expect(() => producto.reducirStock(15)).toThrow(DomainError);
      expect(() => producto.reducirStock(15)).toThrow('No se puede reducir más stock del que hay disponible.');
    });

    test('lanza DomainError si se pasa una cantidad negativa', () => {
      expect(() => producto.reducirStock(-5)).toThrow(DomainError);
      expect(() => producto.reducirStock(-5)).toThrow('No se puede reducir stock con una cantidad negativa');
    });

    test('no modifica el stock si lanza un error por cantidad inválida', () => {
      const stockInicial = producto.stock;
      try {
        producto.reducirStock(-10);
      } catch {}
      expect(producto.stock).toBe(stockInicial);
    });
  });

  describe('aumentarStock', () => {
    test('aumenta el stock en la cantidad especificada', () => {
      producto.aumentarStock(5);
      expect(producto.stock).toBe(15);
    });

    test('aumenta correctamente partiendo de 0', () => {
      producto.stock = 0;
      producto.aumentarStock(10);
      expect(producto.stock).toBe(10);
    });

    test('lanza DomainError si se pasa una cantidad negativa', () => {
      expect(() => producto.aumentarStock(-1000)).toThrow(DomainError);
      expect(() => producto.aumentarStock(-1000)).toThrow('No se puede aumentar stock con una cantidad negativa.');
    });

    test('no modifica el stock si lanza un error al aumentar con cantidad negativa', () => {
      const stockInicial = producto.stock;
      try {
        producto.aumentarStock(-1);
      } catch {}
      expect(producto.stock).toBe(stockInicial);
    });
  });
});
*/

import Producto from '../../../main/domain/Producto.js';
import DomainError from '../../../main/errors/DomainError.js';

describe('Producto', () => {
  let producto;
  let vendedor;

  beforeEach(() => {
    jest.clearAllMocks();
    vendedor = { id: 1, nombre: 'Vendedor Test' };
    producto = new Producto(
      vendedor,
      'Auriculares Bluetooth',
      'Auriculares inalámbricos de alta calidad',
      ['Electrónica', 'Audio'],
      2500,
      'ARS',
      15,
      ['foto1.jpg', 'foto2.jpg'],
      true
    );
  });

  describe('constructor', () => {
    it('debe crear un producto con todos los campos correctamente inicializados', () => {
      expect(producto.id).toBeNull();
      expect(producto.vendedor).toBe(vendedor);
      expect(producto.titulo).toBe('Auriculares Bluetooth');
      expect(producto.descripcion).toBe('Auriculares inalámbricos de alta calidad');
      expect(producto.categorias).toEqual(['Electrónica', 'Audio']);
      expect(producto.precio).toBe(2500);
      expect(producto.moneda).toBe('ARS');
      expect(producto.stock).toBe(15);
      expect(producto.fotos).toEqual(['foto1.jpg', 'foto2.jpg']);
      expect(producto.activo).toBe(true);
      expect(producto.cantidadVendida).toBe(0);
    });

    it('debe crear un producto con los campos mínimos requeridos', () => {
      const minProducto = new Producto(
        vendedor,
        'Producto Test',
        'Descripción Test',
        [],
        100,
        'USD',
        0,
        [],
        false
      );

      expect(minProducto.titulo).toBe('Producto Test');
      expect(minProducto.categorias).toEqual([]);
      expect(minProducto.stock).toBe(0);
      expect(minProducto.fotos).toEqual([]);
      expect(minProducto.activo).toBe(false);
      expect(minProducto.cantidadVendida).toBe(0);
    });

    it('debe crear un producto inactivo con stock cero', () => {
      const inactivo = new Producto(
        vendedor,
        'Producto Inactivo',
        'Sin stock',
        ['Otros'],
        500,
        'ARS',
        0,
        [],
        false
      );

      expect(inactivo.activo).toBe(false);
      expect(inactivo.stock).toBe(0);
    });

    it('debe inicializar cantidadVendida en 0', () => {
      expect(producto.cantidadVendida).toBe(0);
    });
  });

  describe('estaDisponible', () => {
    it('debe retornar true cuando el producto está activo y tiene stock suficiente', () => {
      expect(producto.estaDisponible(5)).toBe(true);
      expect(producto.estaDisponible(10)).toBe(true);
    });

    it('debe retornar true cuando se solicita exactamente el stock disponible', () => {
      expect(producto.estaDisponible(15)).toBe(true);
    });

    it('debe retornar false cuando el producto está activo pero el stock es insuficiente', () => {
      expect(producto.estaDisponible(20)).toBe(false);
      expect(producto.estaDisponible(16)).toBe(false);
    });

    it('debe retornar false cuando el producto está inactivo incluso con stock suficiente', () => {
      producto.activo = false;
      expect(producto.estaDisponible(5)).toBe(false);
      expect(producto.estaDisponible(1)).toBe(false);
    });

    it('debe retornar true cuando se solicita cantidad 0 y el producto está activo', () => {
      expect(producto.estaDisponible(0)).toBe(true);
    });

    it('debe retornar false cuando se solicita cantidad 0 pero el producto está inactivo', () => {
      producto.activo = false;
      expect(producto.estaDisponible(0)).toBe(false);
    });

    it('debe manejar el caso límite con stock = 1', () => {
      producto.stock = 1;
      expect(producto.estaDisponible(1)).toBe(true);
      expect(producto.estaDisponible(2)).toBe(false);
    });

    it('debe manejar producto con stock cero', () => {
      producto.stock = 0;
      expect(producto.estaDisponible(0)).toBe(true);
      expect(producto.estaDisponible(1)).toBe(false);
    });
  });

  describe('reducirStock', () => {
    it('debe reducir el stock por la cantidad especificada', () => {
      producto.reducirStock(5);
      expect(producto.stock).toBe(10);
    });

    it('debe reducir el stock a cero cuando se reduce todo el disponible', () => {
      producto.reducirStock(15);
      expect(producto.stock).toBe(0);
    });

    it('debe reducir el stock en 1', () => {
      const initialStock = producto.stock;
      producto.reducirStock(1);
      expect(producto.stock).toBe(initialStock - 1);
    });

    it('debe tirar DomainError cuando se intenta reducir más stock del disponible', () => {
      expect(() => producto.reducirStock(20)).toThrow(DomainError);
      expect(() => producto.reducirStock(20)).toThrow('No se puede reducir más stock del que hay disponible.');
    });

    it('debe tirar DomainError cuando la cantidad es negativa', () => {
      expect(() => producto.reducirStock(-5)).toThrow(DomainError);
      expect(() => producto.reducirStock(-5)).toThrow('No se puede reducir stock con una cantidad negativa');
    });

    it('debe tirar DomainError cuando la cantidad es negativa (caso límite -1)', () => {
      expect(() => producto.reducirStock(-1)).toThrow(DomainError);
    });

    it('no debe modificar el stock cuando se lanza un error por cantidad negativa', () => {
      const initialStock = producto.stock;
      try {
        producto.reducirStock(-10);
      } catch (e) {
        // Expected error
      }
      expect(producto.stock).toBe(initialStock);
    });

    it('no debe modificar el stock cuando se lanza un error por stock insuficiente', () => {
      const initialStock = producto.stock;
      try {
        producto.reducirStock(100);
      } catch (e) {
        // Expected error
      }
      expect(producto.stock).toBe(initialStock);
    });

    it('debe manejar la reducción de stock a exactamente 1 restante', () => {
      producto.stock = 10;
      producto.reducirStock(9);
      expect(producto.stock).toBe(1);
    });
  });

  describe('aumentarStock', () => {
    it('debe aumentar el stock por la cantidad especificada', () => {
      producto.aumentarStock(5);
      expect(producto.stock).toBe(20);
    });

    it('debe aumentar el stock desde cero', () => {
      producto.stock = 0;
      producto.aumentarStock(10);
      expect(producto.stock).toBe(10);
    });

    it('debe aumentar el stock en 1', () => {
      const initialStock = producto.stock;
      producto.aumentarStock(1);
      expect(producto.stock).toBe(initialStock + 1);
    });

    it('debe manejar grandes aumentos de stock', () => {
      producto.aumentarStock(1000);
      expect(producto.stock).toBe(1015);
    });

    it('debe tirar DomainError cuando la cantidad es negativa (caso límite -1)', () => {
      expect(() => producto.aumentarStock(-10)).toThrow(DomainError);
      expect(() => producto.aumentarStock(-10)).toThrow('No se puede aumentar stock con una cantidad negativa.');
    });

    it('debe tirar DomainError cuando la cantidad es negativa (caso límite -1)', () => {
      expect(() => producto.aumentarStock(-1)).toThrow(DomainError);
    });

    it('no debe modificar el stock cuando se lanza un error por cantidad negativa', () => {
      const initialStock = producto.stock;
      try {
        producto.aumentarStock(-5);
      } catch (e) {
        // Expected error
      }
      expect(producto.stock).toBe(initialStock);
    });

    it('debe manejar múltiples aumentos consecutivos', () => {
      producto.aumentarStock(5);
      producto.aumentarStock(3);
      producto.aumentarStock(2);
      expect(producto.stock).toBe(25);
    });
  });

  describe('aumentarCantidadVendidas', () => {
    it('debe aumentar cantidadVendida por la cantidad especificada', () => {
      producto.aumentarCantidadVendidas(5);
      expect(producto.cantidadVendida).toBe(5);
    });

    it('debe aumentar cantidadVendida desde cero', () => {
      expect(producto.cantidadVendida).toBe(0);
      producto.aumentarCantidadVendidas(10);
      expect(producto.cantidadVendida).toBe(10);
    });

    it('debe manejar múltiples aumentos en las ventas', () => {
      producto.aumentarCantidadVendidas(3);
      producto.aumentarCantidadVendidas(2);
      producto.aumentarCantidadVendidas(5);
      expect(producto.cantidadVendida).toBe(10);
    });

    it('debe aumentar cantidadVendida en 1', () => {
      producto.aumentarCantidadVendidas(1);
      expect(producto.cantidadVendida).toBe(1);
    });

    it('debe tirar DomainError cuando la cantidad es negativa', () => {
      expect(() => producto.aumentarCantidadVendidas(-5)).toThrow(DomainError);
      expect(() => producto.aumentarCantidadVendidas(-5)).toThrow('No se puede aumentar una cantidad negativa las ventas.');
    });

    it('debe tirar DomainError cuando la cantidad es negativa (caso límite -1)', () => {
      expect(() => producto.aumentarCantidadVendidas(-1)).toThrow(DomainError);
    });

    it('no debe modificar cantidadVendida cuando se tira un error por cantidad negativa', () => {
      const initialVendida = producto.cantidadVendida;
      try {
        producto.aumentarCantidadVendidas(-10);
      } catch (e) {
        // Expected error
      }
      expect(producto.cantidadVendida).toBe(initialVendida);
    });

    it('debe manejar grandes cantidades de ventas', () => {
      producto.aumentarCantidadVendidas(1000);
      expect(producto.cantidadVendida).toBe(1000);
    });
  });

  describe('casos límite e integración', () => {
    it('debe manejar operaciones de stock en secuencia', () => {
      producto.reducirStock(5);
      expect(producto.stock).toBe(10);
      
      producto.aumentarStock(3);
      expect(producto.stock).toBe(13);
      
      producto.reducirStock(2);
      expect(producto.stock).toBe(11);
    });

    it('debe manejar ventas y stock de forma independiente', () => {
      producto.reducirStock(5);
      producto.aumentarCantidadVendidas(5);
      
      expect(producto.stock).toBe(10);
      expect(producto.cantidadVendida).toBe(5);
    });

    it('debe mantener la independencia entre stock y cantidadVendida', () => {
      producto.aumentarCantidadVendidas(100);
      expect(producto.stock).toBe(15); // Stock unchanged
      expect(producto.cantidadVendida).toBe(100);
    });

    it('debe manejar la verificación de disponibilidad después de la reducción de stock', () => {
      producto.reducirStock(10);
      expect(producto.estaDisponible(5)).toBe(true);
      expect(producto.estaDisponible(6)).toBe(false);
    });

    it('debe manejar un escenario completo del ciclo de vida del producto', () => {
      // Estado inicial
      expect(producto.stock).toBe(15);
      expect(producto.cantidadVendida).toBe(0);
      expect(producto.activo).toBe(true);
      
      // Venta
      producto.reducirStock(3);
      producto.aumentarCantidadVendidas(3);
      expect(producto.stock).toBe(12);
      expect(producto.cantidadVendida).toBe(3);
      
      // Restock
      producto.aumentarStock(8);
      expect(producto.stock).toBe(20);
      
      // Más Ventas
      producto.reducirStock(5);
      producto.aumentarCantidadVendidas(5);
      expect(producto.stock).toBe(15);
      expect(producto.cantidadVendida).toBe(8);
    });
  });

  describe('manejo de errores', () => {
    it('debe manejar múltiples escenarios de error para reducirStock', () => {
      expect(() => producto.reducirStock(-1)).toThrow(DomainError);
      expect(() => producto.reducirStock(100)).toThrow(DomainError);
      expect(producto.stock).toBe(15);
    });

    it('should handle multiple error scenarios for aumentarStock', () => {
      expect(() => producto.aumentarStock(-1)).toThrow(DomainError);
      expect(() => producto.aumentarStock(-100)).toThrow(DomainError);
      expect(producto.stock).toBe(15); 
    });

    it('debe manejar múltiples escenarios de error para aumentarCantidadVendidas', () => {
      expect(() => producto.aumentarCantidadVendidas(-1)).toThrow(DomainError);
      expect(() => producto.aumentarCantidadVendidas(-50)).toThrow(DomainError);
      expect(producto.cantidadVendida).toBe(0);
    });

    it('debe tirar mensajes de error correctos', () => {
      try {
        producto.reducirStock(-5);
      } catch (error) {
        expect(error).toBeInstanceOf(DomainError);
        expect(error.message).toContain('cantidad negativa');
      }
      
      try {
        producto.reducirStock(100);
      } catch (error) {
        expect(error).toBeInstanceOf(DomainError);
        expect(error.message).toContain('más stock del que hay disponible');
      }
    });
  });
});

