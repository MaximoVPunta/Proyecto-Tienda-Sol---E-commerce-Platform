import mongoose from 'mongoose';
import { Moneda } from "./enumsSchema.js";
import autoIncrementFactory from 'mongoose-sequence';
import { EstadoPedido} from "./enumsSchema.js";
import {cambioEstadoPedidoSchema} from "./cambioEstadoPedidoSchema.js";
import Pedido from '../domain/Pedido.js';
const { Schema, model } = mongoose;
const AutoIncrement = autoIncrementFactory(mongoose);


const pedidoSchema = new Schema({
  numeroPedido: { type: Number, unique: true },
  comprador:{ type: Schema.Types.ObjectId, ref: "Usuario", required: true },
  items: [{ type: Schema.Types.ObjectId, ref: "ItemPedido" }],
  total: { type: Number, required: true },
  moneda: { type: String, enum: Moneda, required: true },
  direccionEntrega: { type: Schema.Types.ObjectId, ref: "DireccionEntrega", required: true },
  estado: { type: String, enum: EstadoPedido, required: true },
  fechaCreacion: { type: Date, default: Date.now },
  historialEstados: [cambioEstadoPedidoSchema]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

pedidoSchema.methods.calcularTotal = function() {
  return this.items.reduce((sum, item) => sum + (item.cantidad * item.precioUnitario), 0);
};

pedidoSchema.methods.validarStock = function() {
  return this.items.every(item => item.stockSuficiente && item.stockSuficiente());
};

pedidoSchema.methods.actualizarEstado = function(nuevoEstado, usuario, motivo) {
  this.estado = nuevoEstado;
  this.historialEstados.push({
    fecha: new Date(),
    estado: nuevoEstado,
    usuario: usuario,
    motivo: motivo
  });
};

pedidoSchema.methods.venderProductos = function() {
  this.items.forEach(item => {
    if (item.producto && item.producto.aumentarCantidadVendidas) {
      item.producto.aumentarCantidadVendidas(item.cantidad);
    }
  });
};

pedidoSchema.methods.getDescripcionProductos = function() {
  return this.items.map(item => item.producto?.titulo || 'Producto sin nombre').join(', ');
};

pedidoSchema.methods.getDireccionCompleta = function() {
  const dir = this.direccionEntrega;
  if (!dir) return 'Sin dirección';
  return `${dir.calle} ${dir.altura}, ${dir.ciudad}, ${dir.provincia}, ${dir.pais}`;
};

pedidoSchema.plugin(AutoIncrement, {
  inc_field: 'numeroPedido',     
  id: 'pedidos_counter',          
  start_seq: 1                 
});

export const PedidoModel = model('Pedido', pedidoSchema);
