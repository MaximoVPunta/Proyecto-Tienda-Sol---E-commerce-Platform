import MetodoPagoService from '../../../main/services/metodoPagoService.js';
import metodoPagoRepository from '../../../main/repository/metodoPagoRepository.js';
import { UsuarioModel } from '../../../main/schemas/usuarioSchemas.js';
import ApiError from '../../../main/errors/ApiError.js';

// Mock del repository y modelo
jest.mock('../../../main/repository/metodoPagoRepository.js');
jest.mock('../../../main/schemas/usuarioSchemas.js');

describe('MetodoPagoService', () => {
  let mockRepository;
  let mockUsuarioModel;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepository = metodoPagoRepository;
    mockUsuarioModel = UsuarioModel;
  });

  describe('constructor y configuración', () => {
    it('debería exportar una instancia de MetodoPagoService', () => {
      expect(MetodoPagoService).toBeDefined();
      expect(typeof MetodoPagoService.agregarMetodoPago).toBe('function');
    });
  });

  describe('agregarMetodoPago', () => {
    const usuarioId = 'user123';
    const datosTarjeta = {
      tipo: 'CREDITO',
      marca: 'VISA',
      numeroTarjeta: '4111111111111111',
      titular: 'JUAN PEREZ',
      vencimiento: '12/25',
      cvv: '123',
      predeterminado: false
    };

    it('debería agregar método de pago exitosamente', async () => {
      const usuarioMock = { _id: usuarioId, nombre: 'Juan' };
      const metodoPagoMock = {
        id: 'mp123',
        tipo: 'CREDITO',
        marca: 'VISA',
        ultimos4Digitos: '1111',
        titular: 'JUAN PEREZ'
      };

      mockUsuarioModel.findById = jest.fn().mockResolvedValue(usuarioMock);
      mockRepository.existeTarjeta.mockResolvedValue(false);
      mockRepository.crear.mockResolvedValue(metodoPagoMock);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      const resultado = await MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta);

      expect(mockUsuarioModel.findById).toHaveBeenCalledWith(usuarioId);
      expect(mockRepository.existeTarjeta).toHaveBeenCalledWith(usuarioId, '1111');
      expect(mockRepository.crear).toHaveBeenCalledWith({
        ...datosTarjeta,
        usuarioId
      });
      expect(mockUsuarioModel.findByIdAndUpdate).toHaveBeenCalledWith(
        usuarioId,
        { $push: { metodosPago: metodoPagoMock.id } }
      );
      expect(resultado).toEqual(metodoPagoMock);
    });

    it('debería rechazar si el usuario no existe', async () => {
      mockUsuarioModel.findById = jest.fn().mockResolvedValue(null);

      await expect(
        MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta)
      ).rejects.toThrow('Usuario no encontrado');
    });

    it('debería rechazar si la tarjeta ya existe', async () => {
      const usuarioMock = { _id: usuarioId, nombre: 'Juan' };
      mockUsuarioModel.findById = jest.fn().mockResolvedValue(usuarioMock);
      mockRepository.existeTarjeta.mockResolvedValue(true);

      await expect(
        MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta)
      ).rejects.toThrow('Ya existe una tarjeta con los últimos 4 dígitos 1111');
    });

    it('debería extraer correctamente los últimos 4 dígitos', async () => {
      const usuarioMock = { _id: usuarioId, nombre: 'Juan' };
      mockUsuarioModel.findById = jest.fn().mockResolvedValue(usuarioMock);
      mockRepository.existeTarjeta.mockResolvedValue(false);
      mockRepository.crear.mockResolvedValue({});
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      await MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta);

      expect(mockRepository.existeTarjeta).toHaveBeenCalledWith(usuarioId, '1111');
    });

    it('debería actualizar usuario con referencia al método de pago', async () => {
      const usuarioMock = { _id: usuarioId, nombre: 'Juan' };
      const metodoPagoMock = { id: 'mp123' };

      mockUsuarioModel.findById = jest.fn().mockResolvedValue(usuarioMock);
      mockRepository.existeTarjeta.mockResolvedValue(false);
      mockRepository.crear.mockResolvedValue(metodoPagoMock);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      await MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta);

      expect(mockUsuarioModel.findByIdAndUpdate).toHaveBeenCalledWith(
        usuarioId,
        { $push: { metodosPago: 'mp123' } }
      );
    });
  });

  describe('obtenerMetodosPago', () => {
    const usuarioId = 'user123';

    it('debería obtener todos los métodos de pago de un usuario', async () => {
      const metodosPagoMock = [
        { id: 'mp1', marca: 'VISA', ultimos4Digitos: '1111' },
        { id: 'mp2', marca: 'MASTERCARD', ultimos4Digitos: '2222' }
      ];

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoMock);

      const resultado = await MetodoPagoService.obtenerMetodosPago(usuarioId);

      expect(mockRepository.findByUsuario).toHaveBeenCalledWith(usuarioId);
      expect(resultado).toEqual(metodosPagoMock);
    });

    it('debería retornar array vacío si no hay métodos de pago', async () => {
      mockRepository.findByUsuario.mockResolvedValue([]);

      const resultado = await MetodoPagoService.obtenerMetodosPago(usuarioId);

      expect(resultado).toEqual([]);
    });
  });

  describe('obtenerMetodoPago', () => {
    const metodoPagoId = 'mp123';
    const usuarioId = 'user123';

    it('debería obtener un método de pago específico', async () => {
      const metodoPagoMock = { id: metodoPagoId, marca: 'VISA', ultimos4Digitos: '1111' };
      const metodosPagoUsuarioMock = [metodoPagoMock];

      mockRepository.findById.mockResolvedValue(metodoPagoMock);
      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);

      const resultado = await MetodoPagoService.obtenerMetodoPago(metodoPagoId, usuarioId);

      expect(mockRepository.findById).toHaveBeenCalledWith(metodoPagoId, false);
      expect(mockRepository.findByUsuario).toHaveBeenCalledWith(usuarioId);
      expect(resultado).toEqual(metodoPagoMock);
    });

    it('debería rechazar si el método de pago no existe', async () => {
      mockRepository.findById.mockResolvedValue(null);

      await expect(
        MetodoPagoService.obtenerMetodoPago(metodoPagoId, usuarioId)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.obtenerMetodoPago(metodoPagoId, usuarioId)
      ).rejects.toThrow('Método de pago no encontrado');
    });

    it('debería rechazar si el método de pago no pertenece al usuario', async () => {
      const metodoPagoMock = { id: metodoPagoId, marca: 'VISA' };
      const metodosPagoUsuarioMock = [
        { id: 'mp999', marca: 'MASTERCARD' }
      ];

      mockRepository.findById.mockResolvedValue(metodoPagoMock);
      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);

      await expect(
        MetodoPagoService.obtenerMetodoPago(metodoPagoId, usuarioId)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.obtenerMetodoPago(metodoPagoId, usuarioId)
      ).rejects.toThrow('No tiene permiso para acceder a este método de pago');
    });

    it('debería verificar propiedad consultando métodos del usuario', async () => {
      const metodoPagoMock = { id: metodoPagoId, marca: 'VISA' };
      const metodosPagoUsuarioMock = [metodoPagoMock];

      mockRepository.findById.mockResolvedValue(metodoPagoMock);
      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);

      await MetodoPagoService.obtenerMetodoPago(metodoPagoId, usuarioId);

      expect(mockRepository.findByUsuario).toHaveBeenCalledWith(usuarioId);
    });
  });

  describe('obtenerMetodoPredeterminado', () => {
    const usuarioId = 'user123';

    it('debería obtener el método de pago predeterminado', async () => {
      const metodoPagoMock = { id: 'mp123', predeterminado: true, marca: 'VISA' };

      mockRepository.findPredeterminadoByUsuario.mockResolvedValue(metodoPagoMock);

      const resultado = await MetodoPagoService.obtenerMetodoPredeterminado(usuarioId);

      expect(mockRepository.findPredeterminadoByUsuario).toHaveBeenCalledWith(usuarioId, false);
      expect(resultado).toEqual(metodoPagoMock);
    });

    it('debería retornar null si no hay método predeterminado', async () => {
      mockRepository.findPredeterminadoByUsuario.mockResolvedValue(null);

      const resultado = await MetodoPagoService.obtenerMetodoPredeterminado(usuarioId);

      expect(resultado).toBeNull();
    });

    it('debería solicitar datos sin información sensible', async () => {
      mockRepository.findPredeterminadoByUsuario.mockResolvedValue({});

      await MetodoPagoService.obtenerMetodoPredeterminado(usuarioId);

      expect(mockRepository.findPredeterminadoByUsuario).toHaveBeenCalledWith(usuarioId, false);
    });
  });

  describe('establecerPredeterminado', () => {
    const metodoPagoId = 'mp123';
    const usuarioId = 'user123';

    it('debería establecer método de pago como predeterminado', async () => {
      const metodoPagoMock = { id: metodoPagoId, predeterminado: true };

      mockRepository.establecerPredeterminado.mockResolvedValue(metodoPagoMock);

      const resultado = await MetodoPagoService.establecerPredeterminado(metodoPagoId, usuarioId);

      expect(mockRepository.establecerPredeterminado).toHaveBeenCalledWith(metodoPagoId, usuarioId);
      expect(resultado).toEqual(metodoPagoMock);
    });

    it('debería rechazar si el método de pago no existe', async () => {
      mockRepository.establecerPredeterminado.mockRejectedValue(
        new Error('Método de pago no encontrado o no pertenece al usuario')
      );

      await expect(
        MetodoPagoService.establecerPredeterminado(metodoPagoId, usuarioId)
      ).rejects.toThrow(ApiError);
    });

    it('debería transformar error de repositorio en ApiError con código 404', async () => {
      mockRepository.establecerPredeterminado.mockRejectedValue(
        new Error('Método de pago no encontrado')
      );

      try {
        await MetodoPagoService.establecerPredeterminado(metodoPagoId, usuarioId);
        fail('Debería haber lanzado un error');
      } catch (error) {
        expect(error).toBeInstanceOf(ApiError);
        expect(error.status).toBe(404);
      }
    });
  });

  describe('eliminarMetodoPago', () => {
    const metodoPagoId = 'mp123';
    const usuarioId = 'user123';

    it('debería eliminar método de pago exitosamente', async () => {
      const usuarioMock = { _id: usuarioId };

      mockRepository.eliminar.mockResolvedValue(true);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      const resultado = await MetodoPagoService.eliminarMetodoPago(metodoPagoId, usuarioId);

      expect(mockRepository.eliminar).toHaveBeenCalledWith(metodoPagoId, usuarioId);
      expect(mockUsuarioModel.findByIdAndUpdate).toHaveBeenCalledWith(
        usuarioId,
        { $pull: { metodosPago: metodoPagoId } }
      );
      expect(resultado).toBe(true);
    });

    it('debería rechazar si el método de pago no existe', async () => {
      mockRepository.eliminar.mockResolvedValue(false);

      await expect(
        MetodoPagoService.eliminarMetodoPago(metodoPagoId, usuarioId)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.eliminarMetodoPago(metodoPagoId, usuarioId)
      ).rejects.toThrow('Método de pago no encontrado o no pertenece al usuario');
    });

    it('debería eliminar referencia del usuario', async () => {
      const usuarioMock = { _id: usuarioId };

      mockRepository.eliminar.mockResolvedValue(true);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      await MetodoPagoService.eliminarMetodoPago(metodoPagoId, usuarioId);

      expect(mockUsuarioModel.findByIdAndUpdate).toHaveBeenCalledWith(
        usuarioId,
        { $pull: { metodosPago: metodoPagoId } }
      );
    });
  });

  describe('obtenerEstadisticas', () => {
    const usuarioId = 'user123';

    it('debería obtener estadísticas de métodos de pago', async () => {
      const estadisticasMock = {
        total: 5,
        activas: 4,
        vencidas: 1,
        porTipo: { CREDITO: 3, DEBITO: 2 },
        porMarca: { VISA: 3, MASTERCARD: 2 }
      };

      mockRepository.obtenerEstadisticas.mockResolvedValue(estadisticasMock);

      const resultado = await MetodoPagoService.obtenerEstadisticas(usuarioId);

      expect(mockRepository.obtenerEstadisticas).toHaveBeenCalledWith(usuarioId);
      expect(resultado).toEqual(estadisticasMock);
    });

    it('debería retornar todas las propiedades de estadísticas', async () => {
      const estadisticasMock = {
        total: 2,
        activas: 2,
        vencidas: 0,
        porTipo: { CREDITO: 2 },
        porMarca: { VISA: 2 }
      };

      mockRepository.obtenerEstadisticas.mockResolvedValue(estadisticasMock);

      const resultado = await MetodoPagoService.obtenerEstadisticas(usuarioId);

      expect(resultado).toHaveProperty('total');
      expect(resultado).toHaveProperty('activas');
      expect(resultado).toHaveProperty('vencidas');
      expect(resultado).toHaveProperty('porTipo');
      expect(resultado).toHaveProperty('porMarca');
    });
  });

  describe('limpiarVencidos', () => {
    const usuarioId = 'user123';

    it('debería limpiar métodos de pago vencidos', async () => {
      const metodosPagoActivosMock = [
        { id: 'mp1', marca: 'VISA' },
        { id: 'mp2', marca: 'MASTERCARD' }
      ];
      const usuarioMock = { _id: usuarioId };

      mockRepository.eliminarVencidos.mockResolvedValue(3);
      mockRepository.findByUsuario.mockResolvedValue(metodosPagoActivosMock);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      const resultado = await MetodoPagoService.limpiarVencidos(usuarioId);

      expect(mockRepository.eliminarVencidos).toHaveBeenCalledWith(usuarioId);
      expect(resultado).toBe(3);
    });

    it('debería actualizar referencias en usuario después de limpiar', async () => {
      const metodosPagoActivosMock = [
        { id: 'mp1', marca: 'VISA' },
        { id: 'mp2', marca: 'MASTERCARD' }
      ];
      const usuarioMock = { _id: usuarioId };

      mockRepository.eliminarVencidos.mockResolvedValue(2);
      mockRepository.findByUsuario.mockResolvedValue(metodosPagoActivosMock);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      await MetodoPagoService.limpiarVencidos(usuarioId);

      expect(mockUsuarioModel.findByIdAndUpdate).toHaveBeenCalledWith(
        usuarioId,
        { metodosPago: ['mp1', 'mp2'] }
      );
    });

    it('debería retornar cantidad eliminada', async () => {
      const usuarioMock = { _id: usuarioId };

      mockRepository.eliminarVencidos.mockResolvedValue(5);
      mockRepository.findByUsuario.mockResolvedValue([]);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      const resultado = await MetodoPagoService.limpiarVencidos(usuarioId);

      expect(resultado).toBe(5);
    });

    it('debería retornar 0 si no hay métodos vencidos', async () => {
      const metodosPagoMock = [{ id: 'mp1' }];
      const usuarioMock = { _id: usuarioId };

      mockRepository.eliminarVencidos.mockResolvedValue(0);
      mockRepository.findByUsuario.mockResolvedValue(metodosPagoMock);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      const resultado = await MetodoPagoService.limpiarVencidos(usuarioId);

      expect(resultado).toBe(0);
    });
  });

  describe('obtenerDatosParaPago', () => {
    const metodoPagoId = 'mp123';
    const usuarioId = 'user123';

    it('debería obtener datos desencriptados para procesar pago', async () => {
      const metodosPagoUsuarioMock = [{ id: metodoPagoId }];
      const metodoPagoCompleteMock = {
        id: metodoPagoId,
        tipo: 'CREDITO',
        marca: 'VISA',
        titular: 'JUAN PEREZ',
        estaVencida: jest.fn().mockReturnValue(false),
        obtenerNumeroTarjeta: jest.fn().mockReturnValue('4111111111111111'),
        obtenerVencimiento: jest.fn().mockReturnValue('12/25'),
        obtenerCVV: jest.fn().mockReturnValue('123')
      };

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);
      mockRepository.findById.mockResolvedValue(metodoPagoCompleteMock);

      const resultado = await MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId);

      expect(mockRepository.findByUsuario).toHaveBeenCalledWith(usuarioId);
      expect(mockRepository.findById).toHaveBeenCalledWith(metodoPagoId, true);
      expect(resultado).toEqual({
        numeroTarjeta: '4111111111111111',
        titular: 'JUAN PEREZ',
        vencimiento: '12/25',
        cvv: '123',
        tipo: 'CREDITO',
        marca: 'VISA'
      });
    });

    it('debería rechazar si no tiene permiso para usar el método de pago', async () => {
      const metodosPagoUsuarioMock = [{ id: 'mp999' }];

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);

      await expect(
        MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId)
      ).rejects.toThrow('No tiene permiso para usar este método de pago');
    });

    it('debería rechazar si el método de pago no existe', async () => {
      const metodosPagoUsuarioMock = [{ id: metodoPagoId }];

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);
      mockRepository.findById.mockResolvedValue(null);

      await expect(
        MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId)
      ).rejects.toThrow('Método de pago no encontrado');
    });

    it('debería rechazar si la tarjeta está vencida', async () => {
      const metodosPagoUsuarioMock = [{ id: metodoPagoId }];
      const metodoPagoCompleteMock = {
        id: metodoPagoId,
        estaVencida: jest.fn().mockReturnValue(true)
      };

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);
      mockRepository.findById.mockResolvedValue(metodoPagoCompleteMock);

      await expect(
        MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId)
      ).rejects.toThrow(ApiError);

      await expect(
        MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId)
      ).rejects.toThrow('La tarjeta está vencida');
    });

    it('debería solicitar datos con información sensible', async () => {
      const metodosPagoUsuarioMock = [{ id: metodoPagoId }];
      const metodoPagoCompleteMock = {
        estaVencida: jest.fn().mockReturnValue(false),
        obtenerNumeroTarjeta: jest.fn().mockReturnValue('4111111111111111'),
        obtenerVencimiento: jest.fn().mockReturnValue('12/25'),
        obtenerCVV: jest.fn().mockReturnValue('123'),
        tipo: 'CREDITO',
        marca: 'VISA',
        titular: 'JUAN'
      };

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);
      mockRepository.findById.mockResolvedValue(metodoPagoCompleteMock);

      await MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId);

      expect(mockRepository.findById).toHaveBeenCalledWith(metodoPagoId, true);
    });

    it('debería verificar propiedad antes de obtener datos sensibles', async () => {
      const metodosPagoUsuarioMock = [{ id: metodoPagoId }];

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);
      mockRepository.findById.mockResolvedValue({
        estaVencida: jest.fn().mockReturnValue(false),
        obtenerNumeroTarjeta: jest.fn().mockReturnValue('4111111111111111'),
        obtenerVencimiento: jest.fn().mockReturnValue('12/25'),
        obtenerCVV: jest.fn().mockReturnValue('123'),
        tipo: 'CREDITO',
        marca: 'VISA',
        titular: 'JUAN'
      });

      await MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId);

      expect(mockRepository.findByUsuario).toHaveBeenCalledWith(usuarioId);
    });

    it('debería llamar a métodos de desencriptación', async () => {
      const metodosPagoUsuarioMock = [{ id: metodoPagoId }];
      const metodoPagoCompleteMock = {
        estaVencida: jest.fn().mockReturnValue(false),
        obtenerNumeroTarjeta: jest.fn().mockReturnValue('4111111111111111'),
        obtenerVencimiento: jest.fn().mockReturnValue('12/25'),
        obtenerCVV: jest.fn().mockReturnValue('123'),
        tipo: 'CREDITO',
        marca: 'VISA',
        titular: 'JUAN'
      };

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoUsuarioMock);
      mockRepository.findById.mockResolvedValue(metodoPagoCompleteMock);

      await MetodoPagoService.obtenerDatosParaPago(metodoPagoId, usuarioId);

      expect(metodoPagoCompleteMock.obtenerNumeroTarjeta).toHaveBeenCalled();
      expect(metodoPagoCompleteMock.obtenerVencimiento).toHaveBeenCalled();
      expect(metodoPagoCompleteMock.obtenerCVV).toHaveBeenCalled();
    });
  });

  describe('manejo de errores y validaciones', () => {
    it('debería propagar errores de repositorio en agregarMetodoPago', async () => {
      const usuarioMock = { _id: 'user123' };
      mockUsuarioModel.findById = jest.fn().mockResolvedValue(usuarioMock);
      mockRepository.existeTarjeta.mockResolvedValue(false);
      mockRepository.crear.mockRejectedValue(new Error('Error de base de datos'));

      await expect(
        MetodoPagoService.agregarMetodoPago('user123', {
          numeroTarjeta: '4111111111111111',
          titular: 'TEST',
          tipo: 'CREDITO',
          marca: 'VISA'
        })
      ).rejects.toThrow('Error de base de datos');
    });

    it('debería propagar errores de repositorio en obtenerMetodosPago', async () => {
      mockRepository.findByUsuario.mockRejectedValue(new Error('Error de conexión'));

      await expect(
        MetodoPagoService.obtenerMetodosPago('user123')
      ).rejects.toThrow('Error de conexión');
    });

    it('debería manejar error al actualizar usuario en eliminarMetodoPago', async () => {
      mockRepository.eliminar.mockResolvedValue(true);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockRejectedValue(
        new Error('Error al actualizar usuario')
      );

      await expect(
        MetodoPagoService.eliminarMetodoPago('mp123', 'user123')
      ).rejects.toThrow('Error al actualizar usuario');
    });
  });

  describe('casos de integración', () => {
    it('debería manejar flujo completo: agregar, establecer predeterminado y eliminar', async () => {
      const usuarioId = 'user123';
      const metodoPagoId = 'mp123';
      const datosTarjeta = {
        numeroTarjeta: '4111111111111111',
        titular: 'JUAN',
        tipo: 'CREDITO',
        marca: 'VISA',
        vencimiento: '12/25',
        cvv: '123'
      };

      // Agregar
      const usuarioMock = { _id: usuarioId };
      const metodoPagoMock = { id: metodoPagoId, marca: 'VISA' };

      mockUsuarioModel.findById = jest.fn().mockResolvedValue(usuarioMock);
      mockRepository.existeTarjeta.mockResolvedValue(false);
      mockRepository.crear.mockResolvedValue(metodoPagoMock);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      const agregado = await MetodoPagoService.agregarMetodoPago(usuarioId, datosTarjeta);
      expect(agregado.id).toBe(metodoPagoId);

      // Establecer predeterminado
      mockRepository.establecerPredeterminado.mockResolvedValue({
        ...metodoPagoMock,
        predeterminado: true
      });

      const predeterminado = await MetodoPagoService.establecerPredeterminado(metodoPagoId, usuarioId);
      expect(predeterminado.predeterminado).toBe(true);

      // Eliminar
      mockRepository.eliminar.mockResolvedValue(true);
      mockUsuarioModel.findByIdAndUpdate = jest.fn().mockResolvedValue(usuarioMock);

      const eliminado = await MetodoPagoService.eliminarMetodoPago(metodoPagoId, usuarioId);
      expect(eliminado).toBe(true);
    });

    it('debería manejar múltiples métodos de pago del mismo usuario', async () => {
      const usuarioId = 'user123';
      const metodosPagoMock = [
        { id: 'mp1', marca: 'VISA', predeterminado: true },
        { id: 'mp2', marca: 'MASTERCARD', predeterminado: false },
        { id: 'mp3', marca: 'AMEX', predeterminado: false }
      ];

      mockRepository.findByUsuario.mockResolvedValue(metodosPagoMock);

      const resultado = await MetodoPagoService.obtenerMetodosPago(usuarioId);

      expect(resultado).toHaveLength(3);
      expect(resultado[0].predeterminado).toBe(true);
    });
  });
});
