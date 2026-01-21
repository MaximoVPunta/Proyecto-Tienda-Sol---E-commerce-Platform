import mongoose from 'mongoose';
import { Moneda } from "./enumsSchema.js";
import Producto from "../domain/Producto.js"; 

const { Schema, model } = mongoose;

const productoSchema = new Schema({
  vendedor: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
  titulo: { type: String, required: true },
  descripcion: { type: String, required: true },
  categorias: [{ type: String, required: true }],
  precio: { type: Number, required: true, min: 0 },
  moneda: { type: String, enum: Moneda, required: true },
  stock: { type: Number, required: true, min: 0 },
  fotos: [{ type: String }],
  activo: { type: Boolean, default: true },
  cantidadVendida: { type: Number, default: 0, min: 0 }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

productoSchema.methods.estaDisponible = function(cantidad) {
  return this.activo && this.stock >= cantidad;
};

productoSchema.methods.reducirStock = function(cantidad) {
  if (this.stock < cantidad) {
    throw new Error('Stock insuficiente');
  }
  this.stock -= cantidad;
};

productoSchema.methods.aumentarStock = function(cantidad) {
  this.stock += cantidad;
};

productoSchema.methods.aumentarCantidadVendidas = function(cantidad) {
  this.cantidadVendida = (this.cantidadVendida || 0) + cantidad;
};

export const ProductoModel = model('Producto', productoSchema);
