import mongoose from "mongoose";
import { EstadoPedido } from "./enumsSchema.js";
import CambioEstadoPedido from "../domain/CambioEstadoPedido.js";

const { Schema } = mongoose;

const cambioEstadoPedidoSchema = new Schema({
  fecha: { type: Date, default: Date.now },
  estado: { type: String, enum: EstadoPedido, required: true },
  usuario: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
  motivo: String
}, {
  _id: false 
});

export { cambioEstadoPedidoSchema };