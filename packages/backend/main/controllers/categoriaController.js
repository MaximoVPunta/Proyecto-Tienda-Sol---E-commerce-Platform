import categoriaService from '../services/categoriaService.js';
import { z } from 'zod';
import mongoose from 'mongoose';

const objectIdSchema = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "ID de MongoDB inválido" }
);

class CategoriaController {
  constructor(service) {
    this.service = service;
  }

  /**
   * POST /categorias - Crear una nueva categoría
   */
  crear(req, res, next) {
    this.service.crear(req.body)
      .then(categoria => res.status(201).json(categoria))
      .catch(next);
  }

  /**
   * GET /categorias - Listar todas las categorías
   */
  listarTodas(req, res, next) {
    this.service.listarTodas()
      .then(categorias => {
        res.json(categorias);
      })
      .catch(next);
  }

  /**
   * GET /categorias/:id - Obtener una categoría por ID
   */
  obtenerPorId(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.service.obtenerPorId(resultId.data)
      .then(categoria => res.json(categoria))
      .catch(next);
  }

  /**
   * DELETE /categorias/:id - Eliminar una categoría
   */
  eliminar(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.service.eliminar(resultId.data)
      .then(categoria => res.json({ 
        mensaje: 'Categoría eliminada exitosamente', 
        categoria 
      }))
      .catch(next);
  }
}

export default new CategoriaController(categoriaService);
export { CategoriaController };
