/*
import Pedido from '../../../main/domain/Pedido.js';
import EstadoPedido from '../../../main/domain/EstadoPedido.js';
import Usuario from '../../../main/domain/Usuario.js';
import Moneda from '../../../main/domain/Moneda.js';
import CambioEstadoPedido from '../../../main/domain/CambioEstadoPedido.js';

describe('Pedido', () => {
  let comprador;
  let direccionEntrega;
  let fechaCreacion;
  let itemMock;
  let pedido;

  beforeEach(() => {
    
    comprador = new Usuario('Juan', 'juan@test.com', 123456, 'COMPRADOR', new Date());
    direccionEntrega = { calle: 'Av. Siempre Viva', altura: 742 };
    fechaCreacion = new Date();

    itemMock = {
      producto: { titulo: 'Auriculares' },
      cantidad: 1,
      subtotal: jest.fn(() => 2000),
      stockSuficiente: jest.fn(() => true),
      obtenerVendedor: jest.fn(() => ({ nombre: 'Vero' })),
    };

    pedido = new Pedido(
      comprador,
      [itemMock],
      Moneda.ARS,
      direccionEntrega,
      EstadoPedido.PENDIENTE,
      fechaCreacion
    );
  });

    /*beforeEach(() => {
    try {
      // Verificar que las clases se importaron correctamente
      console.log('Usuario:', Usuario);
      console.log('EstadoPedido:', EstadoPedido);
      console.log('Moneda:', Moneda);
      console.log('Pedido:', Pedido);
      console.log('CambioEstadoPedido:', CambioEstadoPedido);

      comprador = new Usuario('Juan', 'juan@test.com', 123456, 'COMPRADOR', new Date());
      console.log('Comprador creado:', comprador);

      direccionEntrega = { calle: 'Av. Siempre Viva', altura: 742 };
      fechaCreacion = new Date();

      itemMock = {
        producto: { titulo: 'Auriculares' },
        cantidad: 1,
        subtotal: jest.fn(() => 2000),
        stockSuficiente: jest.fn(() => true),
        obtenerVendedor: jest.fn(() => ({ nombre: 'Vero' })),
      };

      console.log('Creando pedido con:', {
        comprador,
        items: [itemMock],
        moneda: Moneda.ARS,
        direccion: direccionEntrega,
        estado: EstadoPedido.PENDIENTE,
        fecha: fechaCreacion
      });

      pedido = new Pedido(
        comprador,
        [itemMock],
        Moneda.ARS,
        direccionEntrega,
        EstadoPedido.PENDIENTE,
        fechaCreacion
      );
      
      console.log('Pedido creado:', pedido);
    } catch (error) {
      console.error("Error en beforeEach:", error);
      console.error("Tipo de error:", typeof error);
      console.error("Error completo:", JSON.stringify(error, null, 2));
      if (error && error.message) {
        console.error("Mensaje:", error.message);
      }
      if (error && error.stack) {
        console.error("Stack:", error.stack);
      }
      throw error || new Error('Error desconocido en beforeEach');
    }
  });

  describe('calcularTotal', () => {
    test('calcula correctamente el total del pedido con un solo item', () => {
      expect(pedido.calcularTotal()).toBe(2000);
      //expect(itemMock.subtotal).toHaveBeenCalled();
    });

    test('suma correctamente múltiples items', () => {
      const items = [
        { subtotal: jest.fn(() => 1000) },
        { subtotal: jest.fn(() => 1500) },
        { subtotal: jest.fn(() => 500) },
      ];
      const nuevoPedido = new Pedido(
        comprador,
        items,
        Moneda.ARS,
        direccionEntrega,
        EstadoPedido.PENDIENTE,
        fechaCreacion
      );
      expect(nuevoPedido.calcularTotal()).toBe(3000);
      items.forEach(i => expect(i.subtotal).toHaveBeenCalled());
    });

    test('devuelve 0 si no hay items', () => {
      const pedidoVacio = new Pedido(
        comprador,
        [],
        Moneda.ARS,
        direccionEntrega,
        EstadoPedido.PENDIENTE,
        fechaCreacion
      );
      expect(pedidoVacio.calcularTotal()).toBe(0);
    });
  });

  describe('actualizarEstado', () => {
    test('cambia el estado y agrega un nuevo cambio al historial', () => {
      pedido.id = '1';
      pedido.actualizarEstado('ENVIADO', comprador, 'Se despachó el pedido');

      expect(pedido.estado).toBe('ENVIADO');
      expect(pedido.historialEstados).toHaveLength(2);

      const ultimoCambio = pedido.historialEstados.at(-1);
      expect(ultimoCambio).toBeInstanceOf(CambioEstadoPedido);
      expect(ultimoCambio.estado).toBe('ENVIADO');
      expect(ultimoCambio.usuario).toBe(comprador);
      expect(ultimoCambio.motivo).toBe('Se despachó el pedido');
    });

    test('permite múltiples actualizaciones y las acumula', () => {
      pedido.id = '2';
      pedido.actualizarEstado('EN_PROCESO', comprador, 'Procesando');
      pedido.actualizarEstado('ENTREGADO', comprador, 'Entregado al cliente');

      expect(pedido.historialEstados).toHaveLength(3);
      expect(pedido.historialEstados.map(c => c.estado)).toEqual([
        EstadoPedido.PENDIENTE,
        'EN_PROCESO',
        'ENTREGADO',
      ]);
    });
  });

  describe('validarStock', () => {
    test('devuelve true si todos los items tienen stock suficiente', () => {
      itemMock.stockSuficiente.mockReturnValue(true);
      expect(pedido.validarStock()).toBe(true);
      expect(itemMock.stockSuficiente).toHaveBeenCalled();
    });

    test('devuelve false si algún item no tiene stock suficiente', () => {
      const itemConFaltaStock = {
        ...itemMock,
        stockSuficiente: jest.fn(() => false),
      };
      const pedidoSinStock = new Pedido(
        comprador,
        [itemMock, itemConFaltaStock],
        Moneda.ARS,
        direccionEntrega,
        EstadoPedido.PENDIENTE,
        fechaCreacion
      );

      expect(pedidoSinStock.validarStock()).toBe(false);
      expect(itemMock.stockSuficiente).toHaveBeenCalled();
      expect(itemConFaltaStock.stockSuficiente).toHaveBeenCalled();
    });

    test('devuelve true si el pedido no tiene items (caso límite)', () => {
      const pedidoVacio = new Pedido(
        comprador,
        [],
        Moneda.ARS,
        direccionEntrega,
        EstadoPedido.PENDIENTE,
        fechaCreacion
      );
      expect(pedidoVacio.validarStock()).toBe(true);
    });
  });
});*/

import Pedido from '../../../main/domain/Pedido.js';
import CambioEstadoPedido from '../../../main/domain/CambioEstadoPedido.js';

describe('Pedido', () => {
  let compradorMock;
  let vendedorMock;
  let direccionEntrega;
  let fechaCreacion;
  let itemMock1;
  let itemMock2;
  let productoMock1;
  let productoMock2;
  let pedido;

  beforeEach(() => {
    jest.clearAllMocks();

    compradorMock = {
      id: 1,
      nombre: 'Juan Comprador',
      email: 'juan@test.com',
      tipo: 'COMPRADOR'
    };

    vendedorMock = {
      id: 2,
      nombre: 'Maria Vendedora',
      email: 'maria@test.com',
      tipo: 'VENDEDOR'
    };

    direccionEntrega = {
      calle: 'Av. Siempre Viva',
      altura: 742,
      ciudad: 'Springfield'
    };

    fechaCreacion = new Date('2025-01-15T10:00:00Z');

    productoMock1 = {
      id: 1,
      titulo: 'Auriculares Bluetooth',
      precio: 2000,
      stock: 10,
      vendedor: vendedorMock,
      reducirStock: jest.fn()
    };

    productoMock2 = {
      id: 2,
      titulo: 'Mouse Gaming',
      precio: 1500,
      stock: 5,
      vendedor: vendedorMock,
      reducirStock: jest.fn()
    };

    itemMock1 = {
      producto: productoMock1,
      cantidad: 2,
      precioUnitario: 2000,
      subtotal: jest.fn(() => 4000),
      stockSuficiente: jest.fn(() => true),
      obtenerVendedor: jest.fn(() => vendedorMock),
      vender: jest.fn()
    };

    itemMock2 = {
      producto: productoMock2,
      cantidad: 1,
      precioUnitario: 1500,
      subtotal: jest.fn(() => 1500),
      stockSuficiente: jest.fn(() => true),
      obtenerVendedor: jest.fn(() => vendedorMock),
      vender: jest.fn()
    };

    pedido = new Pedido(
      compradorMock,
      [itemMock1, itemMock2],
      'ARS',
      direccionEntrega,
      'PENDIENTE',
      fechaCreacion
    );
  });

  describe('constructor', () => {
    it('debe crear un pedido con todos los campos correctamente inicializados', () => {
      expect(pedido.id).toBeNull();
      expect(pedido.comprador).toBe(compradorMock);
      expect(pedido.items).toEqual([itemMock1, itemMock2]);
      expect(pedido.moneda).toBe('ARS');
      expect(pedido.direccionEntrega).toBe(direccionEntrega);
      expect(pedido.estado).toBe('PENDIENTE');
      expect(pedido.fechaCreacion).toBe(fechaCreacion);
    });

    it('debe calcular el total en la construcción', () => {
      expect(pedido.total).toBe(5500);
      expect(itemMock1.subtotal).toHaveBeenCalled();
      expect(itemMock2.subtotal).toHaveBeenCalled();
    });

    it('debe inicializar historialEstados con la entrada de creación', () => {
      expect(pedido.historialEstados).toHaveLength(1);
      expect(pedido.historialEstados[0]).toBeInstanceOf(CambioEstadoPedido);
      expect(pedido.historialEstados[0].estado).toBe('PENDIENTE');
      expect(pedido.historialEstados[0].motivo).toBe('Creación de pedido');
    });

    it('debe crear un pedido con un solo item', () => {
      const singleItemPedido = new Pedido(
        compradorMock,
        [itemMock1],
        'USD',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(singleItemPedido.items).toHaveLength(1);
      expect(singleItemPedido.total).toBe(4000);
    });

    it('debe crear un pedido con un array vacío de items', () => {
      const emptyPedido = new Pedido(
        compradorMock,
        [],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(emptyPedido.items).toHaveLength(0);
      expect(emptyPedido.total).toBe(0);
    });

    it('debe usar el historialEstados proporcionado si no está vacío', () => {
      const customHistorial = [
        new CambioEstadoPedido(fechaCreacion, 'CONFIRMADO', { id: 1 }, compradorMock, 'Confirmado')
      ];

      const pedidoConHistorial = new Pedido(
        compradorMock,
        [itemMock1],
        'ARS',
        direccionEntrega,
        'CONFIRMADO',
        fechaCreacion,
        customHistorial
      );

      expect(pedidoConHistorial.historialEstados).toEqual(customHistorial);
      expect(pedidoConHistorial.historialEstados).toHaveLength(1);
    });
  });

  describe('calcularTotal', () => {
    it('debe calcular el total correctamente con múltiples items', () => {
      const total = pedido.calcularTotal();
      expect(total).toBe(5500);
      expect(itemMock1.subtotal).toHaveBeenCalled();
      expect(itemMock2.subtotal).toHaveBeenCalled();
    });

    it('debe retornar 0 para items vacíos', () => {
      const emptyPedido = new Pedido(
        compradorMock,
        [],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(emptyPedido.calcularTotal()).toBe(0);
    });

    it('debe calcular el total con un solo item', () => {
      const singleItemPedido = new Pedido(
        compradorMock,
        [itemMock1],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(singleItemPedido.calcularTotal()).toBe(4000);
    });

    it('debe manejar items con subtotal 0', () => {
      const zeroItem = {
        ...itemMock1,
        subtotal: jest.fn(() => 0)
      };

      const zeroPedido = new Pedido(
        compradorMock,
        [zeroItem, itemMock2],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(zeroPedido.calcularTotal()).toBe(1500);
    });

    it('debe recalcular el total en múltiples llamadas', () => {
      const total1 = pedido.calcularTotal();
      const total2 = pedido.calcularTotal();
      
      expect(total1).toBe(total2);
      expect(total1).toBe(5500);
    });

    it('debe manejar un gran número de items', () => {
      const manyItems = Array(10).fill(null).map(() => ({
        subtotal: jest.fn(() => 1000)
      }));

      const largePedido = new Pedido(
        compradorMock,
        manyItems,
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(largePedido.calcularTotal()).toBe(10000);
    });
  });

  describe('actualizarEstado', () => {
    beforeEach(() => {
      pedido.id = 'pedido-123';
    });

    it('debe actualizar el estado y agregar al historial', () => {
      pedido.actualizarEstado('CONFIRMADO', compradorMock, 'Pedido confirmado');

      expect(pedido.estado).toBe('CONFIRMADO');
      expect(pedido.historialEstados).toHaveLength(2);
    });

    it('debe agregar CambioEstadoPedido al historial con los datos correctos', () => {
      pedido.actualizarEstado('ENVIADO', compradorMock, 'Se despachó el pedido');

      const ultimoCambio = pedido.historialEstados[pedido.historialEstados.length - 1];
      
      expect(ultimoCambio).toBeInstanceOf(CambioEstadoPedido);
      expect(ultimoCambio.estado).toBe('ENVIADO');
      expect(ultimoCambio.usuario).toBe(compradorMock);
      expect(ultimoCambio.motivo).toBe('Se despachó el pedido');
      expect(ultimoCambio.fecha).toBeInstanceOf(Date);
    });

    it('debe manejar múltiples actualizaciones de estado', () => {
      pedido.actualizarEstado('CONFIRMADO', compradorMock, 'Confirmado');
      pedido.actualizarEstado('EN_PROCESO', vendedorMock, 'En proceso');
      pedido.actualizarEstado('ENVIADO', vendedorMock, 'Enviado');

      expect(pedido.estado).toBe('ENVIADO');
      expect(pedido.historialEstados).toHaveLength(4);
      
      const estados = pedido.historialEstados.map(h => h.estado);
      expect(estados).toEqual(['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENVIADO']);
    });

    it('debe preservar las entradas previas del historial', () => {
      const initialLength = pedido.historialEstados.length;
      
      pedido.actualizarEstado('CONFIRMADO', compradorMock, 'Confirmado');
      
      expect(pedido.historialEstados).toHaveLength(initialLength + 1);
      expect(pedido.historialEstados[0].estado).toBe('PENDIENTE');
    });

    it('debe manejar actualización de estado sin motivo', () => {
      pedido.actualizarEstado('CANCELADO', compradorMock);

      const ultimoCambio = pedido.historialEstados[pedido.historialEstados.length - 1];
      expect(ultimoCambio.estado).toBe('CANCELADO');
      expect(ultimoCambio.motivo).toBeUndefined();
    });

    it('debe actualizar la referencia de estado en el historial', () => {
      pedido.actualizarEstado('ENTREGADO', compradorMock, 'Entregado');

      const ultimoCambio = pedido.historialEstados[pedido.historialEstados.length - 1];
      expect(ultimoCambio.pedido.id).toBe('pedido-123');
    });
  });

  describe('validarStock', () => {
    it('debe retornar true cuando todos los items tienen stock suficiente', () => {
      itemMock1.stockSuficiente.mockReturnValue(true);
      itemMock2.stockSuficiente.mockReturnValue(true);

      const result = pedido.validarStock();

      expect(result).toBe(true);
      expect(itemMock1.stockSuficiente).toHaveBeenCalled();
      expect(itemMock2.stockSuficiente).toHaveBeenCalled();
    });

    it('debe retornar false cuando algún item tiene stock insuficiente', () => {
      itemMock1.stockSuficiente.mockReturnValue(true);
      itemMock2.stockSuficiente.mockReturnValue(false);

      const result = pedido.validarStock();

      expect(result).toBe(false);
    });

    it('debe retornar false cuando el primer item tiene stock insuficiente', () => {
      itemMock1.stockSuficiente.mockReturnValue(false);
      itemMock2.stockSuficiente.mockReturnValue(true);

      const result = pedido.validarStock();

      expect(result).toBe(false);
    });

    it('debe retornar true para pedido con items vacíos', () => {
      const emptyPedido = new Pedido(
        compradorMock,
        [],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(emptyPedido.validarStock()).toBe(true);
    });

    it('debe llamar a stockSuficiente en todos los items', () => {
      itemMock1.stockSuficiente.mockReturnValue(true);
      itemMock2.stockSuficiente.mockReturnValue(true);

      pedido.validarStock();

      expect(itemMock1.stockSuficiente).toHaveBeenCalledTimes(1);
      expect(itemMock2.stockSuficiente).toHaveBeenCalledTimes(1);
    });

    it('debe detener la evaluación en el primer stock insuficiente', () => {
      itemMock1.stockSuficiente.mockReturnValue(false);
      itemMock2.stockSuficiente.mockReturnValue(true);

      pedido.validarStock();

      expect(itemMock1.stockSuficiente).toHaveBeenCalled();
    });
  });

  describe('getVendedor', () => {
    it('debe retornar vendedor del primer item', () => {
      const vendedor = pedido.getVendedor();
      
      expect(vendedor).toBe(vendedorMock);
      expect(itemMock1.obtenerVendedor).toHaveBeenCalled();
    });

    it('debe retornar null para pedido sin items', () => {
      const emptyPedido = new Pedido(
        compradorMock,
        [],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(emptyPedido.getVendedor()).toBeNull();
    });

    it('debe retornar vendedor incluso con múltiples items', () => {
      const vendedor = pedido.getVendedor();
      
      expect(vendedor).toBe(vendedorMock);
      expect(itemMock1.obtenerVendedor).toHaveBeenCalled();
      expect(itemMock2.obtenerVendedor).not.toHaveBeenCalled();
    });

    it('debe manejar cuando el primer item retorna null', () => {
      itemMock1.obtenerVendedor.mockReturnValue(null);
      
      expect(pedido.getVendedor()).toBeNull();
    });

    it('debe manejar cuando el primer item retorna undefined', () => {
      itemMock1.obtenerVendedor.mockReturnValue(undefined);
      
      expect(pedido.getVendedor()).toBeUndefined();
    });
  });

  describe('getDescripcionProductos', () => {
    it('debe retornar la descripción de todos los productos', () => {
      const descripcion = pedido.getDescripcionProductos();
      
      expect(descripcion).toBe('Auriculares Bluetooth x2, Mouse Gaming x1');
    });

    it('debe retornar cadena vacía para pedido sin items', () => {
      const emptyPedido = new Pedido(
        compradorMock,
        [],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(emptyPedido.getDescripcionProductos()).toBe('');
    });

    it('debe formatear correctamente un solo item', () => {
      const singlePedido = new Pedido(
        compradorMock,
        [itemMock1],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(singlePedido.getDescripcionProductos()).toBe('Auriculares Bluetooth x2');
    });

    it('debe manejar items con cantidad = 1', () => {
      const singleQuantityItem = {
        producto: { titulo: 'Teclado' },
        cantidad: 1,
        subtotal: jest.fn(() => 3000),
        stockSuficiente: jest.fn(() => true),
        obtenerVendedor: jest.fn(() => vendedorMock),
        vender: jest.fn()
      };

      const pedido = new Pedido(
        compradorMock,
        [singleQuantityItem],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(pedido.getDescripcionProductos()).toBe('Teclado x1');
    });
  });

  describe('getDireccionCompleta', () => {
    it('debe retornar la dirección formateada', () => {
      const direccion = pedido.getDireccionCompleta();
      
      expect(direccion).toBe('Av. Siempre Viva 742');
    });

    it('debe manejar diferentes direcciones', () => {
      const otraDireccion = {
        calle: 'Calle Falsa',
        altura: 123,
        ciudad: 'Capital'
      };

      const otroPedido = new Pedido(
        compradorMock,
        [itemMock1],
        'ARS',
        otraDireccion,
        'PENDIENTE',
        fechaCreacion
      );

      expect(otroPedido.getDireccionCompleta()).toBe('Calle Falsa 123');
    });

    it('debe manejar altura numérica', () => {
      const direccion = pedido.getDireccionCompleta();
      expect(direccion).toContain('742');
    });

    it('debe concatenar calle y altura con espacio', () => {
      const direccion = pedido.getDireccionCompleta();
      expect(direccion).toMatch(/^.+ \d+$/);
    });
  });

  describe('venderProductos', () => {
    it('debe llamar a vender en todos los items', () => {
      pedido.venderProductos();

      expect(itemMock1.vender).toHaveBeenCalled();
      expect(itemMock2.vender).toHaveBeenCalled();
    });

    it('debe llamar a reducirStock en todos los productos', () => {
      pedido.venderProductos();

      expect(productoMock1.reducirStock).toHaveBeenCalledWith(2);
      expect(productoMock2.reducirStock).toHaveBeenCalledWith(1);
    });

    it('debe procesar los items en orden', () => {
      const callOrder = [];
      
      itemMock1.vender.mockImplementation(() => callOrder.push('vender1'));
      productoMock1.reducirStock.mockImplementation(() => callOrder.push('stock1'));
      itemMock2.vender.mockImplementation(() => callOrder.push('vender2'));
      productoMock2.reducirStock.mockImplementation(() => callOrder.push('stock2'));

      pedido.venderProductos();

      expect(callOrder).toEqual(['vender1', 'stock1', 'vender2', 'stock2']);
    });

    it('debe manejar arreglo de items vacío', () => {
      const emptyPedido = new Pedido(
        compradorMock,
        [],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(() => emptyPedido.venderProductos()).not.toThrow();
    });

    it('debe llamar a vender antes de reducirStock para cada item', () => {
      const calls = [];
      
      itemMock1.vender.mockImplementation(() => calls.push('vender1'));
      productoMock1.reducirStock.mockImplementation(() => calls.push('reducir1'));

      const singlePedido = new Pedido(
        compradorMock,
        [itemMock1],
        'ARS',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      singlePedido.venderProductos();

      expect(calls[0]).toBe('vender1');
      expect(calls[1]).toBe('reducir1');
    });
  });

  describe('escenarios de integración', () => {
    it('debe manejar el flujo completo de un pedido', () => {
      pedido.id = 'order-001';
      
      // Validar stock
      expect(pedido.validarStock()).toBe(true);
      
      // Calcular total
      expect(pedido.calcularTotal()).toBe(5500);
      
      // Actualizar estado
      pedido.actualizarEstado('CONFIRMADO', compradorMock, 'Pedido confirmado');
      expect(pedido.estado).toBe('CONFIRMADO');
      
      // Procesar venta
      pedido.venderProductos();
      expect(itemMock1.vender).toHaveBeenCalled();
      expect(productoMock1.reducirStock).toHaveBeenCalledWith(2);
    });

    it('debe mantener la integridad de los datos a través de las operaciones', () => {
      const originalItems = pedido.items;
      const originalComprador = pedido.comprador;
      const originalDireccion = pedido.direccionEntrega;

      pedido.calcularTotal();
      pedido.validarStock();
      pedido.getVendedor();
      pedido.getDescripcionProductos();
      pedido.getDireccionCompleta();

      expect(pedido.items).toBe(originalItems);
      expect(pedido.comprador).toBe(originalComprador);
      expect(pedido.direccionEntrega).toBe(originalDireccion);
    });

    it('debe manejar transiciones de estado', () => {
      pedido.id = 'order-002';

      pedido.actualizarEstado('CONFIRMADO', compradorMock, 'Confirmado');
      pedido.actualizarEstado('EN_PROCESO', vendedorMock, 'En proceso');
      pedido.actualizarEstado('ENVIADO', vendedorMock, 'Enviado');
      pedido.actualizarEstado('ENTREGADO', compradorMock, 'Entregado');

      expect(pedido.estado).toBe('ENTREGADO');
      expect(pedido.historialEstados).toHaveLength(5);
    });
  });

  describe('casos límite', () => {
    it('debe manejar pedido con id nulo', () => {
      expect(pedido.id).toBeNull();
      
      pedido.actualizarEstado('CONFIRMADO', compradorMock, 'Test');
      const ultimoCambio = pedido.historialEstados[pedido.historialEstados.length - 1];
      expect(ultimoCambio.pedido.id).toBeNull();
    });

    it('debe manejar diferentes monedas', () => {
      const usdPedido = new Pedido(
        compradorMock,
        [itemMock1],
        'USD',
        direccionEntrega,
        'PENDIENTE',
        fechaCreacion
      );

      expect(usdPedido.moneda).toBe('USD');
    });

    it('debe preservar fechaCreacion', () => {
      expect(pedido.fechaCreacion).toBe(fechaCreacion);
      expect(pedido.fechaCreacion).toBeInstanceOf(Date);
    });

    it('debe manejar mutación del arreglo de items', () => {
      const originalLength = pedido.items.length;
      pedido.calcularTotal();
      expect(pedido.items.length).toBe(originalLength);
    });
  });
});

