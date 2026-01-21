import notificacionesService from '../services/notificacionService.js';
import { z } from 'zod';
import mongoose from 'mongoose';

const objectIdSchema = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "ID de MongoDB inválido" }
);

class NotificacionesController {
  listarNoLeidas(req, res, next) {
    const { page = 1, limit = 10 } = req.query;
    const resultId = objectIdSchema.safeParse(req.params.usuarioId);
    
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID de usuario inválido", 
        details: resultId.error.errors 
      });
    }

    notificacionesService.listarPorUsuario(resultId.data, page, limit, false)
      .then(resultado => {
        if (!resultado.data.length) return res.status(204).send();
        res.status(200).json(resultado);
      })
      .catch(next);
  }

  listarLeidas(req, res, next) {
    const { page = 1, limit = 10 } = req.query;
    const resultId = objectIdSchema.safeParse(req.params.usuarioId);
    
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID de usuario inválido", 
        details: resultId.error.errors 
      });
    }

    notificacionesService.listarPorUsuario(resultId.data, page, limit, true)
      .then(resultado => {
        if (!resultado.data.length) return res.status(204).send();
        res.status(200).json(resultado);
      })
      .catch(next);
  }

  marcarComoLeida(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    notificacionesService.marcarComoLeida(resultId.data)
      .then(notificacion => {
        if (!notificacion) return res.status(404).json({ error: 'Notificación no encontrada' });
        res.status(200).json(notificacion);
      })
      .catch(next);
  }
}

export default new NotificacionesController();
