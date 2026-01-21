import mongoose from "mongoose";
import Categoria from "../domain/Categoria.js"

const { Schema, model } = mongoose;

const categoriaSchema = new Schema({
  nombre: { type: String, required: true, unique: true },
  descripcion: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

export const CategoriaModel = model("Categoria", categoriaSchema);