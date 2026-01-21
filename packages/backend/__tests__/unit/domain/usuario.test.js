/*// tests/Usuario.test.js
import Usuario from "../../../main/domain/Usuario.js";
import TipoUsuario from "../../../main/domain/TipoUsuario.js";

describe("Clase Usuario", () => {
  it("debería crear un usuario válido con todos los campos", () => {
    const fecha = new Date();
    const usuario = new Usuario(
      "JuanPerez",
      "juan@example.com",
      123456789,
      TipoUsuario.ADMIN,
      fecha
    );

    expect(usuario.nombre).toBe("JuanPerez");
    expect(usuario.email).toBe("juan@example.com");
    expect(usuario.telefono).toBe(123456789);
    expect(usuario.tipo).toBe(TipoUsuario.ADMIN);
    expect(usuario.fechaAlta).toBe(fecha);
  });

  it("debería crear un usuario válido con solo nombre y email", () => {
    const usuario = new Usuario("Maria", "maria@example.com");

    expect(usuario.nombre).toBe("Maria");
    expect(usuario.email).toBe("maria@example.com");
    expect(usuario.telefono).toBeUndefined();
    expect(usuario.tipo).toBeUndefined();
    expect(usuario.fechaAlta).toBeUndefined();
  });

  it("debería lanzar error si el nombre es demasiado corto", () => {
    expect(() => new Usuario("Jo", "jo@example.com")).toThrow();
  });

  it("debería lanzar error si el email no es válido", () => {
    expect(() => new Usuario("Juan", "no-es-email")).toThrow();
  });

  it("debería lanzar error si el teléfono es negativo", () => {
    expect(() => new Usuario("Juan", "juan@example.com", -10)).toThrow();
  });

  it("debería permitir valores de tipo de usuario definidos en TipoUsuario", () => {
    const comprador = new Usuario("Lucas", "lucas@example.com", undefined, TipoUsuario.COMPRADOR);
    const vendedor = new Usuario("Sofía", "sofia@example.com", undefined, TipoUsuario.VENDEDOR);
    const admin = new Usuario("Carlos", "carlos@example.com", undefined, TipoUsuario.ADMIN);

    expect(comprador.tipo).toBe(TipoUsuario.COMPRADOR);
    expect(vendedor.tipo).toBe(TipoUsuario.VENDEDOR);
    expect(admin.tipo).toBe(TipoUsuario.ADMIN);
  });

  it("debería aceptar fechaAlta válida como objeto Date", () => {
    const fecha = new Date("2025-10-07");
    const usuario = new Usuario("Pedro", "pedro@example.com", undefined, undefined, fecha);
    expect(usuario.fechaAlta).toBeInstanceOf(Date);
    expect(usuario.fechaAlta).toEqual(fecha);
  });

  it("debería lanzar error si fechaAlta no es una instancia de Date", () => {
    expect(() => new Usuario("Pedro", "pedro@example.com", undefined, undefined, "2025-10-07")).toThrow();
  });
});*/

import Usuario from "../../../main/domain/Usuario.js";

describe('Usuario', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('crea un usuario válido con todos los campos', () => {
      const fecha = new Date();
      const usuario = new Usuario(
        "Maximo Punta",
        "maximo@example.com",
        "password123",
        "1234567890",
        "ADMIN",
        fecha
      );

      expect(usuario.nombre).toBe("Maximo Punta");
      expect(usuario.email).toBe("maximo@example.com");
      expect(usuario.password).toBe("password123");
      expect(usuario.telefono).toBe("1234567890");
      expect(usuario.tipo).toBe("ADMIN");
      expect(usuario.fechaAlta).toBe(fecha);
    });

    it('crea un usuario válido con solo los campos obligatorios', () => {
      const usuario = new Usuario(
        "Candela Nieva",
        "candela@example.com",
        "securepass",
        undefined,
        "COMPRADOR"
      );

      expect(usuario.nombre).toBe("Candela Nieva");
      expect(usuario.email).toBe("candela@example.com");
      expect(usuario.password).toBe("securepass");
      expect(usuario.telefono).toBeUndefined();
      expect(usuario.tipo).toBe("COMPRADOR");
      expect(usuario.fechaAlta).toBeUndefined();
    });

    it('crea un usuario sin contraseña opcional', () => {
      const usuario = new Usuario(
        "Santiago Torres",
        "santiago@example.com",
        undefined,
        "555-1234",
        "VENDEDOR"
      );

      expect(usuario.nombre).toBe("Santiago Torres");
      expect(usuario.email).toBe("santiago@example.com");
      expect(usuario.password).toBeUndefined();
      expect(usuario.telefono).toBe("555-1234");
      expect(usuario.tipo).toBe("VENDEDOR");
    });
  });

  describe('errores de validación', () => {
    it('debería lanzar error si el nombre es corto', () => {
      expect(() => new Usuario(
        "Jo",
        "jo@example.com",
        "password",
        undefined,
        "COMPRADOR"
      )).toThrow();
    });

    it('debería tirar error si el nombre es largo', () => {
      const longName = "a".repeat(51);
      expect(() => new Usuario(
        longName,
        "test@example.com",
        "password",
        undefined,
        "COMPRADOR"
      )).toThrow();
    });

    it('debería tirar error si el email es inválido', () => {
      expect(() => new Usuario(
        "Juan",
        "no-es-email",
        "password",
        undefined,
        "COMPRADOR"
      )).toThrow();
    });

    it('debería tirar error si el email está vacío', () => {
      expect(() => new Usuario(
        "Juan",
        "",
        "password",
        undefined,
        "COMPRADOR"
      )).toThrow();
    });

    it('debería tirar error si la contraseña es corta', () => {
      expect(() => new Usuario(
        "PedroAmor",
        "pedro@example.com",
        "12345",
        undefined,
        "COMPRADOR"
      )).toThrow();
    });

    it('debería tirar error si el tipo es inválido', () => {
      expect(() => new Usuario(
        "Juan",
        "juan@example.com",
        "password",
        undefined,
        "INVALID_TYPE"
      )).toThrow();
    });

    it('debería tirar error si fechaAlta no es Date', () => {
      expect(() => new Usuario(
        "Pedro",
        "pedro@example.com",
        "password",
        undefined,
        "COMPRADOR",
        "2025-10-07"
      )).toThrow();
    });
  });

  describe('tipos de usuario', () => {
    it('debería permitir el tipo COMPRADOR', () => {
      const comprador = new Usuario(
        "Lucas",
        "lucas@example.com",
        "password",
        undefined,
        "COMPRADOR"
      );
      expect(comprador.tipo).toBe("COMPRADOR");
    });

    it('debería permitir el tipo VENDEDOR', () => {
      const vendedor = new Usuario(
        "Sofía",
        "sofia@example.com",
        "password",
        undefined,
        "VENDEDOR"
      );
      expect(vendedor.tipo).toBe("VENDEDOR");
    });

    it('debería permitir el tipo ADMIN', () => {
      const admin = new Usuario(
        "Carlos",
        "carlos@example.com",
        "password",
        undefined,
        "ADMIN"
      );
      expect(admin.tipo).toBe("ADMIN");
    });
  });

  describe('métodos', () => {
    it('esVendedor debería retornar true para tipo VENDEDOR y falso para los demás', () => {
      const vendedor = new Usuario(
        "Vendedor",
        "vendedor@example.com",
        "password",
        undefined,
        "VENDEDOR"
      );
      expect(vendedor.esVendedor()).toBe(true);
      expect(vendedor.esComprador()).toBe(false);
      expect(vendedor.esAdmin()).toBe(false);
    });

    it('esComprador debería retornar true para tipo COMPRADOR y falso para los demás', () => {
      const comprador = new Usuario(
        "Comprador",
        "comprador@example.com",
        "password",
        undefined,
        "COMPRADOR"
      );
      expect(comprador.esComprador()).toBe(true);
      expect(comprador.esVendedor()).toBe(false);
      expect(comprador.esAdmin()).toBe(false);
    });

    it('esAdmin debería retornar true para tipo ADMIN y falso para los demás', () => {
      const admin = new Usuario(
        "Admin",
        "admin@example.com",
        "password",
        undefined,
        "ADMIN"
      );
      expect(admin.esAdmin()).toBe(true);
      expect(admin.esVendedor()).toBe(false);
      expect(admin.esComprador()).toBe(false);
    });
  });

  describe('casos límite', () => {
    it('debe aceptar una fecha válida para fechaAlta', () => {
      const fecha = new Date("2025-10-07");
      const usuario = new Usuario(
        "Pedro",
        "pedro@example.com",
        "password",
        undefined,
        "COMPRADOR",
        fecha
      );
      expect(usuario.fechaAlta).toBeInstanceOf(Date);
      expect(usuario.fechaAlta).toEqual(fecha);
    });

    it('debe aceptar la longitud mínima válida para nombre', () => {
      const usuario = new Usuario(
        "Tom",
        "tom@example.com",
        "password",
        undefined,
        "COMPRADOR"
      );
      expect(usuario.nombre).toBe("Tom");
      expect(usuario.nombre.length).toBe(3);
    });

    it('debe aceptar la longitud máxima válida para nombre', () => {
      const maxName = "a".repeat(50);
      const usuario = new Usuario(
        maxName,
        "test@example.com",
        "password",
        undefined,
        "COMPRADOR"
      );
      expect(usuario.nombre).toBe(maxName);
      expect(usuario.nombre.length).toBe(50);
    });

    it('debe aceptar la longitud mínima válida para password', () => {
      const usuario = new Usuario(
        "Test",
        "test@example.com",
        "123456",
        undefined,
        "COMPRADOR"
      );
      expect(usuario.password).toBe("123456");
      expect(usuario.password.length).toBe(6);
    });

    it('debe manejar el campo opcional telefono', () => {
      const conTelefono = new Usuario(
        "User1",
        "user1@example.com",
        "password",
        "555-1234",
        "COMPRADOR"
      );
      const sinTelefono = new Usuario(
        "User2",
        "user2@example.com",
        "password",
        undefined,
        "COMPRADOR"
      );

      expect(conTelefono.telefono).toBe("555-1234");
      expect(sinTelefono.telefono).toBeUndefined();
    });
  });

  describe('validación del esquema', () => {
    it('debe tener una propiedad estática schema', () => {
      expect(Usuario.schema).toBeDefined();
      expect(typeof Usuario.schema.parse).toBe('function');
    });

    it('debe validar los datos a través del esquema', () => {
      const validData = {
        nombre: "Test",
        email: "test@example.com",
        password: "password123",
        telefono: "123456",
        tipo: "COMPRADOR",
        fechaAlta: new Date()
      };

      expect(() => Usuario.schema.parse(validData)).not.toThrow();
    });

    it('debe rechazar datos inválidos a través del esquema', () => {
      const invalidData = {
        nombre: "T",
        email: "invalid-email",
        tipo: "INVALID"
      };

      expect(() => Usuario.schema.parse(invalidData)).toThrow();
    });
  });

  describe('manejo de errores', () => {
    it('debe manejar nombre nulo', () => {
      expect(() => new Usuario(
        null,
        "test@example.com",
        "password",
        undefined,
        "COMPRADOR"
      )).toThrow();
    });

    it('debe manejar email indefinido', () => {
      expect(() => new Usuario(
        "Test",
        undefined,
        "password",
        undefined,
        "COMPRADOR"
      )).toThrow();
    });

    it('debe manejar tipo nulo', () => {
      expect(() => new Usuario(
        "Test",
        "test@example.com",
        "password",
        undefined,
        null
      )).toThrow();
    });
  });
});