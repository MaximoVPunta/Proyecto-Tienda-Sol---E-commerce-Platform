import mongoose from "mongoose";
import Notificacion  from "../domain/Notificacion.js";

const { Schema, model } = mongoose;

const notificacionSchema = new Schema({
  usuarioDestino: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
  mensaje: { type: String, required: true },
  fechaAlta: { type: Date, default: Date.now },
  leida: { type: Boolean, default: false },
  fechaLeida: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});


notificacionSchema.methods.marcarComoLeida = function(fechaLeida = new Date()) {
  this.leida = true;
  this.fechaLeida = fechaLeida;
};

export const NotificacionModel = model('Notificacion', notificacionSchema);