import { z } from "zod";
import mongoose from "mongoose";
import pedidoService from "../services/pedidoService.js";

const objectIdSchema = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "ID de MongoDB inválido" }
);

class PedidoController {
  constructor(pedidoService) {
    this.pedidoService = pedidoService;
  }

  crearPedido(req, res, next) {
    this.pedidoService.crearPedido(req.body)
      .then(pedido => res.status(201).json(pedido))
      .catch(next);
  }

  obtenerPedido(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.pedidoService.obtenerPedido(resultId.data)
      .then(pedido => res.json(pedido))
      .catch(next);
  }

  listarTodos(req, res, next) {
    const { page = 1, limit = 10, estado, compradorId, orden = '-createdAt' } = req.query;
    
    const filtros = {};
    
    if (estado) {
      filtros.estadoActual = estado;
    }

    if (compradorId) {
      const resultId = objectIdSchema.safeParse(compradorId);
      if (!resultId.success) {
        return res.status(400).json({ 
          error: "ID de comprador inválido", 
          details: resultId.error.errors 
        });
      }
      filtros.comprador = compradorId;
    }

    this.pedidoService.listarTodos(parseInt(page), parseInt(limit), filtros, orden)
      .then(resultado => res.json(resultado))
      .catch(next);
  }

  listarPorVendedor(req, res, next) {
    const vendedorId = req.usuario.id;

    this.pedidoService.listarPorVendedor(vendedorId)
      .then(resultado => res.status(200).json(resultado))
      .catch(next);
  }

 actualizarEstadoPedido(req, res, next) {
  const resultId = objectIdSchema.safeParse(req.params.id);
  if (!resultId.success) {
    return res.status(400).json({ 
      error: "ID inválido", 
      details: resultId.error.errors 
    });
  }
  const { estado } = req.body; 
  const usuarioId = req.usuario;

  const motivo = req.body.motivo || `Estado actualizado por ${req.usuario.nombre}`;

  this.pedidoService.actualizarEstadoPedido(resultId.data, estado, usuarioId, motivo)
 
    .then(resultado => {
      res.status(resultado.status || 200).json(resultado.data);
    })
    .catch(next);
}
}

export default new PedidoController(pedidoService);
export { PedidoController };
