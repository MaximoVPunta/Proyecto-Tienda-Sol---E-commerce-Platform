import mongoose from "mongoose";
import { TipoUsuario } from "./enumsSchema.js";
import Usuario from "../domain/Usuario.js"

const { Schema, model } = mongoose;

const usuarioSchema = new Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false }, // No se devuelve por defecto en queries
  telefono: String,

  roles: [{ type: String, enum: TipoUsuario, required: true }],
  rolActivo: { type: String, enum: TipoUsuario },
  tipo: { type: String, enum: TipoUsuario },
  fechaAlta: { type: Date, default: Date.now },
  // Referencia a métodos de pago encriptados (en colección separada)
  metodosPago: [{ type: Schema.Types.ObjectId, ref: 'MetodoPago' }]
}, {
  timestamps: true,
  toJSON: { 
    virtuals: true,
    transform: function(doc, ret) {
      // Eliminar password del JSON response
      delete ret.password;
      return ret;
    }
  },
  toObject: { 
    virtuals: true,
    transform: function(doc, ret) {
      // Eliminar password del objeto
      delete ret.password;
      return ret;
    }
  }
});

usuarioSchema.methods.esVendedor = function() {
  return this.roles && this.roles.includes('VENDEDOR');
};

usuarioSchema.methods.esComprador = function() {
  return this.roles && this.roles.includes('COMPRADOR');
};

usuarioSchema.methods.esAdmin = function() {
  return this.roles && this.roles.includes('ADMIN');
};

usuarioSchema.methods.tieneRol = function(rol) {
  return this.roles && this.roles.includes(rol);
};

// Método para agregar un rol
usuarioSchema.methods.agregarRol = function(rol) {
  if (!this.roles) this.roles = [];
  if (!this.roles.includes(rol)) {
    this.roles.push(rol);
  }
};

// Método para remover un rol
usuarioSchema.methods.removerRol = function(rol) {
  if (this.roles) {
    this.roles = this.roles.filter(r => r !== rol);
  }
};

// Método para cambiar rol activo
usuarioSchema.methods.cambiarRolActivo = function(rol) {
  if (this.roles && this.roles.includes(rol)) {
    this.rolActivo = rol;
    this.tipo = rol;
    return true;
  }
  return false;
};

export const UsuarioModel = model("Usuario", usuarioSchema);
