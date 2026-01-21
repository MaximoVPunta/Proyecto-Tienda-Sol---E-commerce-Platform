/*import Notificacion from '../../../main/domain/Notificacion.js';

describe('Notificacion', () => {
  let usuarioDestino;
  let mensaje;
  let fechaAlta;
  let notificacion;

  beforeEach(() => {
    usuarioDestino = { id: 1, nombre: 'Hipo' };
    mensaje = 'Tu pedido fue enviado';
    fechaAlta = new Date('2025-10-05');
    notificacion = new Notificacion(usuarioDestino, mensaje, fechaAlta);
  });

  describe('constructor', () => {
    test('inicializa correctamente todas las propiedades', () => {
      expect(notificacion.id).toBeNull();
      expect(notificacion.usuarioDestino).toBe(usuarioDestino);
      expect(notificacion.mensaje).toBe(mensaje);
      expect(notificacion.fechaAlta).toBe(fechaAlta);
      expect(notificacion.leida).toBe(false);
      expect(notificacion.fechaLeida).toBeNull();
    });

    test('puede crearse con mensaje vacío o usuarioDestino null', () => {
      const n = new Notificacion(null, '', fechaAlta);
      expect(n.usuarioDestino).toBeNull();
      expect(n.mensaje).toBe('');
      expect(n.leida).toBe(false);
    });

    test('mantiene el tipo de fechaAlta como Date', () => {
      expect(notificacion.fechaAlta instanceof Date).toBe(true);
    });
  });

  describe('marcarComoLeida', () => {
    test('marca la notificación como leída y asigna fechaLeida', () => {
      const fechaLeida = new Date('2025-10-06');
      notificacion.marcarComoLeida(fechaLeida);
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBe(fechaLeida);
    });

    test('puede marcar como leída múltiples veces, actualizando la fecha', () => {
      const primeraFecha = new Date('2025-10-06');
      const segundaFecha = new Date('2025-10-07');
      notificacion.marcarComoLeida(primeraFecha);
      notificacion.marcarComoLeida(segundaFecha);
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBe(segundaFecha);
    });

    test('mantiene leida en true aunque se llame sin fecha', () => {
      notificacion.marcarComoLeida();
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBeUndefined();
    });
  });
});
*/

import Notificacion from '../../../main/domain/Notificacion.js';

describe('Notificacion', () => {
  let usuarioDestinoMock;
  let mensaje;
  let fechaAlta;
  let notificacion;

  beforeEach(() => {
    jest.clearAllMocks();

    usuarioDestinoMock = {
      id: 1,
      nombre: 'Juan Usuario',
      email: 'juan@test.com',
      tipo: 'COMPRADOR'
    };

    mensaje = 'Tu pedido ha sido enviado y está en camino';
    fechaAlta = new Date('2025-10-05T14:30:00Z');
    notificacion = new Notificacion(usuarioDestinoMock, mensaje, fechaAlta);
  });

  describe('constructor', () => {
    it('debe crear notificacion con todos los campos correctamente inicializados', () => {
      expect(notificacion.id).toBeNull();
      expect(notificacion.usuarioDestino).toBe(usuarioDestinoMock);
      expect(notificacion.mensaje).toBe(mensaje);
      expect(notificacion.fechaAlta).toBe(fechaAlta);
      expect(notificacion.leida).toBe(false);
      expect(notificacion.fechaLeida).toBeNull();
    });

    it('debe crear notificacion con mensaje corto', () => {
      const shortNotif = new Notificacion(usuarioDestinoMock, 'Hola', fechaAlta);
      
      expect(shortNotif.mensaje).toBe('Hola');
      expect(shortNotif.leida).toBe(false);
    });

    it('debe crear notificacion con mensaje vacío', () => {
      const emptyNotif = new Notificacion(usuarioDestinoMock, '', fechaAlta);
      
      expect(emptyNotif.mensaje).toBe('');
      expect(emptyNotif.usuarioDestino).toBe(usuarioDestinoMock);
    });

    it('debe crear notificacion con mensaje largo', () => {
      const longMessage = 'Este es un mensaje muy largo '.repeat(10);
      const longNotif = new Notificacion(usuarioDestinoMock, longMessage, fechaAlta);
      
      expect(longNotif.mensaje).toBe(longMessage);
    });

    it('debe crear notificacion con usuarioDestino nulo', () => {
      const nullUserNotif = new Notificacion(null, mensaje, fechaAlta);
      
      expect(nullUserNotif.usuarioDestino).toBeNull();
      expect(nullUserNotif.mensaje).toBe(mensaje);
      expect(nullUserNotif.leida).toBe(false);
    });

    it('debe crear notificacion con usuarioDestino indefinido', () => {
      const undefinedUserNotif = new Notificacion(undefined, mensaje, fechaAlta);
      
      expect(undefinedUserNotif.usuarioDestino).toBeUndefined();
    });

    it('debe mantener fechaAlta como instancia de Date', () => {
      expect(notificacion.fechaAlta).toBeInstanceOf(Date);
      expect(notificacion.fechaAlta).toBe(fechaAlta);
    });

    it('debe inicializar leida como false', () => {
      expect(notificacion.leida).toBe(false);
      expect(notificacion.leida).not.toBe(true);
    });

    it('debe inicializar fechaLeida como null', () => {
      expect(notificacion.fechaLeida).toBeNull();
      expect(notificacion.fechaLeida).not.toBeInstanceOf(Date);
    });

    it('debe inicializar id como null', () => {
      expect(notificacion.id).toBeNull();
    });

    it('debe permitir establecer id después de la construcción', () => {
      notificacion.id = 'notif-123';
      expect(notificacion.id).toBe('notif-123');
    });
  });

  describe('marcarComoLeida', () => {
    it('debe marcar notificacion como leida con fecha proporcionada', () => {
      const fechaLeida = new Date('2025-10-06T10:00:00Z');
      
      notificacion.marcarComoLeida(fechaLeida);
      
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBe(fechaLeida);
    });

    it('debe marcar notificacion como leida sin parámetro de fecha', () => {
      notificacion.marcarComoLeida();
      
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBeUndefined();
    });

    it('debe actualizar fechaLeida cuando se llama múltiples veces', () => {
      const primeraFecha = new Date('2025-10-06T10:00:00Z');
      const segundaFecha = new Date('2025-10-07T15:30:00Z');
      
      notificacion.marcarComoLeida(primeraFecha);
      expect(notificacion.fechaLeida).toBe(primeraFecha);
      
      notificacion.marcarComoLeida(segundaFecha);
      expect(notificacion.fechaLeida).toBe(segundaFecha);
      expect(notificacion.leida).toBe(true);
    });

    it('debe mantener leida como true después de múltiples llamadas', () => {
      notificacion.marcarComoLeida(new Date('2025-10-06'));
      notificacion.marcarComoLeida(new Date('2025-10-07'));
      notificacion.marcarComoLeida(new Date('2025-10-08'));
      
      expect(notificacion.leida).toBe(true);
    });

    it('debe manejar el parámetro fechaLeida nulo', () => {
      notificacion.marcarComoLeida(null);
      
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBeNull();
    });

    it('debe manejar el parámetro fechaLeida indefinido explícitamente', () => {
      notificacion.marcarComoLeida(undefined);
      
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBeUndefined();
    });

    it('debe marcar como leida inmediatamente después de la creación', () => {
      const newNotif = new Notificacion(usuarioDestinoMock, 'Test', new Date());
      expect(newNotif.leida).toBe(false);
      
      newNotif.marcarComoLeida(new Date());
      expect(newNotif.leida).toBe(true);
    });

    it('debe preservar otras propiedades al marcar como leida', () => {
      const originalMensaje = notificacion.mensaje;
      const originalUsuario = notificacion.usuarioDestino;
      const originalFechaAlta = notificacion.fechaAlta;
      
      notificacion.marcarComoLeida(new Date());
      
      expect(notificacion.mensaje).toBe(originalMensaje);
      expect(notificacion.usuarioDestino).toBe(originalUsuario);
      expect(notificacion.fechaAlta).toBe(originalFechaAlta);
    });

    it('debe aceptar un objeto Date para fechaLeida', () => {
      const fecha = new Date('2025-11-15T12:00:00Z');
      notificacion.marcarComoLeida(fecha);
      
      expect(notificacion.fechaLeida).toBeInstanceOf(Date);
      expect(notificacion.fechaLeida).toBe(fecha);
    });

    it('debe manejar marcar una notificación ya leída', () => {
      const firstDate = new Date('2025-10-06');
      const secondDate = new Date('2025-10-08');
      
      notificacion.marcarComoLeida(firstDate);
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBe(firstDate);
      
      notificacion.marcarComoLeida(secondDate);
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBe(secondDate);
    });
  });

  describe('transiciones de estado', () => {
    it('debe transicionar de no leída a leída', () => {
      expect(notificacion.leida).toBe(false);
      expect(notificacion.fechaLeida).toBeNull();
      
      const fechaLeida = new Date();
      notificacion.marcarComoLeida(fechaLeida);
      
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBe(fechaLeida);
    });

    it('no debe revertir de leída a no leída', () => {
      notificacion.marcarComoLeida(new Date());
      expect(notificacion.leida).toBe(true);
      
      notificacion.leida = false;
      expect(notificacion.leida).toBe(false);
    });

    it('debe permitir cambios manuales de estado', () => {
      notificacion.leida = true;
      expect(notificacion.leida).toBe(true);
      
      notificacion.fechaLeida = new Date();
      expect(notificacion.fechaLeida).toBeInstanceOf(Date);
    });
  });

  describe('usuarioDestino', () => {
    it('debe funcionar con diferentes estructuras de usuario', () => {
      const minimalUser = { id: 5 };
      const notif = new Notificacion(minimalUser, 'Test', new Date());
      
      expect(notif.usuarioDestino).toBe(minimalUser);
      expect(notif.usuarioDestino.id).toBe(5);
    });

    it('debe funcionar con objeto usuario completo', () => {
      const completeUser = {
        id: 10,
        nombre: 'Usuario Completo',
        email: 'completo@test.com',
        telefono: '123456789',
        tipo: 'VENDEDOR',
        fechaAlta: new Date()
      };
      
      const notif = new Notificacion(completeUser, 'Mensaje completo', new Date());
      
      expect(notif.usuarioDestino).toBe(completeUser);
      expect(notif.usuarioDestino.nombre).toBe('Usuario Completo');
    });

    it('debe preservar la referencia de usuarioDestino', () => {
      const user = { id: 1, nombre: 'Test' };
      const notif1 = new Notificacion(user, 'Msg1', new Date());
      const notif2 = new Notificacion(user, 'Msg2', new Date());
      
      expect(notif1.usuarioDestino).toBe(notif2.usuarioDestino);
    });
  });

  describe('mensaje', () => {
    it('debe manejar caracteres especiales en el mensaje', () => {
      const specialMsg = 'Pedido #12345 - $100.50 (10% descuento)';
      const notif = new Notificacion(usuarioDestinoMock, specialMsg, fechaAlta);
      
      expect(notif.mensaje).toBe(specialMsg);
    });

    it('debe manejar mensajes con saltos de línea', () => {
      const multilineMsg = 'Primera línea\nSegunda línea\nTercera línea';
      const notif = new Notificacion(usuarioDestinoMock, multilineMsg, fechaAlta);
      
      expect(notif.mensaje).toBe(multilineMsg);
      expect(notif.mensaje).toContain('\n');
    });

    it('debe manejar mensajes con caracteres unicode', () => {
      const unicodeMsg = 'Pedido enviado ✓ 🚚 📦';
      const notif = new Notificacion(usuarioDestinoMock, unicodeMsg, fechaAlta);
      
      expect(notif.mensaje).toBe(unicodeMsg);
    });
  });

  describe('fechaAlta', () => {
    it('debe preservar la fecha y hora exactas', () => {
      const exactDate = new Date('2025-11-15T14:23:45.678Z');
      const notif = new Notificacion(usuarioDestinoMock, mensaje, exactDate);
      
      expect(notif.fechaAlta).toBe(exactDate);
      expect(notif.fechaAlta.getTime()).toBe(exactDate.getTime());
    });

    it('debe funcionar con diferentes formatos de fecha', () => {
      const date1 = new Date('2025-01-01');
      const notif1 = new Notificacion(usuarioDestinoMock, 'Msg1', date1);
      
      expect(notif1.fechaAlta).toBe(date1);
    });

    it('debe manejar la fecha actual', () => {
      const now = new Date();
      const notif = new Notificacion(usuarioDestinoMock, mensaje, now);
      
      expect(notif.fechaAlta).toBe(now);
      expect(notif.fechaAlta).toBeInstanceOf(Date);
    });
  });

  describe('escenarios de integración', () => {
    it('debe manejar el ciclo completo de una notificación', () => {
      // Crear notificación
      const notif = new Notificacion(usuarioDestinoMock, 'Nuevo pedido', new Date());
      expect(notif.leida).toBe(false);
      
      // Asignar ID (simulando guardado en base de datos)
      notif.id = 'notif-001';
      expect(notif.id).toBe('notif-001');
      
      // Marcar como leída
      const readDate = new Date();
      notif.marcarComoLeida(readDate);
      expect(notif.leida).toBe(true);
      expect(notif.fechaLeida).toBe(readDate);
    });

    it('debe mantener la integridad de los datos a través de las operaciones', () => {
      const originalMsg = notificacion.mensaje;
      const originalUser = notificacion.usuarioDestino;
      const originalFechaAlta = notificacion.fechaAlta;
      
      notificacion.id = 'test-id';
      notificacion.marcarComoLeida(new Date());
      
      expect(notificacion.mensaje).toBe(originalMsg);
      expect(notificacion.usuarioDestino).toBe(originalUser);
      expect(notificacion.fechaAlta).toBe(originalFechaAlta);
    });

    it('debe manejar múltiples notificaciones para el mismo usuario', () => {
      const notif1 = new Notificacion(usuarioDestinoMock, 'Mensaje 1', new Date());
      const notif2 = new Notificacion(usuarioDestinoMock, 'Mensaje 2', new Date());
      const notif3 = new Notificacion(usuarioDestinoMock, 'Mensaje 3', new Date());
      
      notif1.marcarComoLeida(new Date());
      
      expect(notif1.leida).toBe(true);
      expect(notif2.leida).toBe(false);
      expect(notif3.leida).toBe(false);
    });
  });

  describe('casos límite', () => {
    it('debe manejar fechas muy antiguas', () => {
      const oldDate = new Date('2000-01-01');
      const notif = new Notificacion(usuarioDestinoMock, mensaje, oldDate);
      
      expect(notif.fechaAlta).toBe(oldDate);
    });

    it('debe manejar fechas futuras', () => {
      const futureDate = new Date('2030-12-31');
      const notif = new Notificacion(usuarioDestinoMock, mensaje, futureDate);
      
      expect(notif.fechaAlta).toBe(futureDate);
    });

    it('debe manejar lecturas consecutivas rápidas', () => {
      const date1 = new Date('2025-10-06T10:00:00Z');
      const date2 = new Date('2025-10-06T10:00:01Z');
      const date3 = new Date('2025-10-06T10:00:02Z');
      
      notificacion.marcarComoLeida(date1);
      notificacion.marcarComoLeida(date2);
      notificacion.marcarComoLeida(date3);
      
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBe(date3);
    });

    it('debe preservar la notificación incluso si el usuario es modificado', () => {
      const user = { id: 1, nombre: 'Original' };
      const notif = new Notificacion(user, 'Test', new Date());
      
      user.nombre = 'Modificado';
      
      expect(notif.usuarioDestino.nombre).toBe('Modificado');
      expect(notif.usuarioDestino).toBe(user);
    });

    it('debe manejar misma fechaAlta y fechaLeida', () => {
      const sameDate = new Date('2025-10-06');
      const notif = new Notificacion(usuarioDestinoMock, mensaje, sameDate);
      
      notif.marcarComoLeida(sameDate);
      
      expect(notif.fechaAlta).toBe(sameDate);
      expect(notif.fechaLeida).toBe(sameDate);
    });
  });

  describe('acceso a propiedades', () => {
    it('debe permitir leer todas las propiedades', () => {
      expect(() => notificacion.id).not.toThrow();
      expect(() => notificacion.usuarioDestino).not.toThrow();
      expect(() => notificacion.mensaje).not.toThrow();
      expect(() => notificacion.fechaAlta).not.toThrow();
      expect(() => notificacion.leida).not.toThrow();
      expect(() => notificacion.fechaLeida).not.toThrow();
    });

    it('debe permitir escribir en todas las propiedades', () => {
      notificacion.id = 'new-id';
      notificacion.leida = true;
      notificacion.fechaLeida = new Date();
      
      expect(notificacion.id).toBe('new-id');
      expect(notificacion.leida).toBe(true);
      expect(notificacion.fechaLeida).toBeInstanceOf(Date);
    });
  });
});