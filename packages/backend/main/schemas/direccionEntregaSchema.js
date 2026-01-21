import mongoose from "mongoose";
import DireccionEntrega from "../domain/DireccionEntrega.js";

const { Schema, model } = mongoose;

const direccionEntregaSchema = new Schema({
  calle: { type: String, required: true },
  altura: { type: String, required: true },
  piso: String,
  departamento: String,
  codigoPostal: { type: String, required: true },
  ciudad: { type: String, required: true },
  provincia: { type: String, required: true },
  pais: { type: String, required: true },
  latitud: Number,
  longitud: Number
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

export const DireccionEntregaModel = model("DireccionEntrega", direccionEntregaSchema);