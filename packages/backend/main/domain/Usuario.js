import { z } from "zod";
import { TipoUsuario } from '../schemas/enumsSchema.js';

const schema = z.object({
  nombre: z.string().min(3).max(50),
  email: z.email(),
  password: z.string().min(6).optional(), // Solo para creación, no se expone después
  telefono: z.string().optional(),
  tipo: z.enum(['COMPRADOR', 'VENDEDOR', 'ADMIN']).optional(), // Deprecated, mantener para compatibilidad
  roles: z.array(z.enum(['COMPRADOR', 'VENDEDOR', 'ADMIN'])).min(1).optional(),
  rolActivo: z.enum(['COMPRADOR', 'VENDEDOR', 'ADMIN']).optional(),
  fechaAlta: z.date().optional()
});

class Usuario {
  static schema = schema;

  constructor(nombre, email, password, telefono, tipo, fechaAlta, roles, rolActivo) {
    const parsed = Usuario.schema.parse({ 
      nombre, 
      email, 
      password,
      telefono, 
      tipo,
      roles,
      rolActivo,
      fechaAlta 
    });

    this.nombre = parsed.nombre;
    this.email = parsed.email;
    this.password = parsed.password; // Se hasheará en el repository
    this.telefono = parsed.telefono;
    this.tipo = parsed.tipo || parsed.rolActivo; // Compatibilidad
    this.roles = parsed.roles || (parsed.tipo ? [parsed.tipo] : []); // Array de roles
    this.rolActivo = parsed.rolActivo || parsed.tipo; // Rol actual
    this.fechaAlta = parsed.fechaAlta;
  }

  // Método para verificar si tiene un rol específico
  tieneRol(rol) {
    return this.roles && this.roles.includes(rol);
  }

  // Método para verificar si es vendedor
  esVendedor() {
    return this.tieneRol('VENDEDOR');
  }

  // Método para verificar si es comprador
  esComprador() {
    return this.tieneRol('COMPRADOR');
  }

  // Método para verificar si es admin
  esAdmin() {
    return this.tieneRol('ADMIN');
  }

  // Método para agregar un rol
  agregarRol(nuevoRol) {
    if (!this.roles) {
      this.roles = [];
    }
    if (!this.roles.includes(nuevoRol)) {
      this.roles.push(nuevoRol);
    }
  }

  // Método para remover un rol
  removerRol(rol) {
    if (this.roles && this.roles.length > 1) {
      this.roles = this.roles.filter(r => r !== rol);
      // Si se removió el rol activo, cambiar al primero disponible
      if (this.rolActivo === rol) {
        this.rolActivo = this.roles[0];
        this.tipo = this.rolActivo;
      }
    }
  }

  // Método para cambiar el rol activo
  cambiarRolActivo(nuevoRol) {
    if (this.tieneRol(nuevoRol)) {
      this.rolActivo = nuevoRol;
      this.tipo = nuevoRol; // Mantener sincronizado
    }
  }
}

export default Usuario;