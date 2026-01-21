import { z } from "zod";
import mongoose from "mongoose";
import productoService from "../services/productoService.js";

const objectIdSchema = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "ID de MongoDB inválido" }
);

class ProductoController {
  constructor(productoService) {
    this.productoService = productoService;
  }

  crearProducto(req, res, next) {
    this.productoService.crearProducto(req.body)
      .then(producto => res.status(201).json(producto))
      .catch(next);
  }

  obtenerProducto(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.productoService.obtenerProducto(resultId.data)
      .then(producto => res.json(producto))
      .catch(next);
  }

  listarPaginados(req, res, next) {
    const { 
      page = 1, 
      limit = 10, 
      termino,
      titulo,
      descripcion,
      categoria, 
      minPrecio, 
      maxPrecio,
      soloConStock,
      ordenPrimario,
      ordenSecundario
    } = req.query;

    const filtros = { 
      termino, 
      titulo, 
      descripcion, 
      categoria, 
      minPrecio, 
      maxPrecio,
      soloConStock 
    };

    this.productoService.listarPaginados(page, limit, filtros, ordenPrimario, ordenSecundario)
      .then(resultado => {
        if (!resultado.data.length) return res.status(204).send();
        res.status(200).json(resultado);
      })
      .catch(next);
  }

  listarPorVendedor(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.vendedorId);
    if (!resultId.success) {
      console.error('❌ [Controller] ID de vendedor inválido:', req.params.vendedorId);
      return res.status(400).json({ 
        error: "ID de vendedor inválido", 
        details: resultId.error.errors 
      });
    }

    console.log('🔍 [Controller] Solicitando productos del vendedor:', resultId.data);

    this.productoService.listarPorVendedor(resultId.data)
      .then(productos => {
        console.log(`✅ [Controller] Enviando ${productos.length} productos al frontend`);
        res.json(productos);
      })
      .catch(next);
  }

  actualizarProducto(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.productoService.actualizarProducto(resultId.data, req.body)
      .then(producto => res.json(producto))
      .catch(next);
  }

  eliminarProducto(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.productoService.eliminar(resultId.data)
      .then(producto => res.json(producto))
      .catch(next);
  }
}

export default new ProductoController(productoService);
