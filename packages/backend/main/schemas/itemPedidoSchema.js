import mongoose from "mongoose";
import itemPedido from "../domain/ItemPedido.js";

const { Schema, model } = mongoose;

const itemPedidoSchema = new Schema({
  producto: { type: Schema.Types.ObjectId, ref: "Producto", required: true },
  cantidad: { type: Number, required: true },
  precioUnitario: { type: Number, required: true }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Métodos de instancia
itemPedidoSchema.methods.subtotal = function() {
  return this.cantidad * this.precioUnitario;
};

itemPedidoSchema.methods.stockSuficiente = function() {
  return this.producto && this.producto.estaDisponible && this.producto.estaDisponible(this.cantidad);
};

itemPedidoSchema.methods.obtenerVendedor = function() {
  return this.producto?.vendedor;
};

itemPedidoSchema.methods.vender = function() {
  if (this.producto) {
    this.producto.reducirStock(this.cantidad);
    this.producto.aumentarCantidadVendidas(this.cantidad);
  }
};

export const ItemPedidoModel = model("ItemPedido", itemPedidoSchema);