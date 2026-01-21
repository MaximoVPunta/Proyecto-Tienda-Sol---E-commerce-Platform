import usuarioService from '../services/usuarioService.js';
import pedidoService from '../services/pedidoService.js';
import notificacionService from '../services/notificacionService.js';
import authService from '../services/authService.js';
import { z } from 'zod';
import mongoose from 'mongoose';

const objectIdSchema = z.string().refine(
  (val) => mongoose.Types.ObjectId.isValid(val),
  { message: "ID de MongoDB inválido" }
);

class UsuarioController {
  constructor(usuarioService, pedidoService, notificacionService) {
    this.usuarioService = usuarioService;
    this.pedidoService = pedidoService;
    this.notificacionService = notificacionService;
  }

  crear(req, res, next) {
    this.usuarioService.crear(req.body)
      .then(usuario => res.status(201).json(usuario))
      .catch(next);
  }

  listar(req, res, next) {
    const { page = 1, limit = 10, nombre, tipo } = req.query;
    const filtros = { nombre, tipo };

    this.usuarioService.listar(page, limit, filtros)
      .then(resultado => {
        if (!resultado.data.length) return res.status(204).send();
        res.status(200).json(resultado);
      })
      .catch(next);
  }

  obtenerPorId(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.usuarioService.obtenerPorId(resultId.data)
      .then(usuario => res.status(200).json(usuario))
      .catch(next);
  }

  eliminar(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    this.usuarioService.eliminar(resultId.data)
      .then(eliminado => res.status(200).json(eliminado))
      .catch(next);
  }

  listarPedidos(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    const { page = 1, limit = 10, estado, orden } = req.query;

    this.pedidoService.listarPorUsuario(resultId.data, page, limit, estado, orden)
      .then(resultado => res.json(resultado))
      .catch(next);
  }

  obtenerPedidoEspecifico(req, res, next) {
    const resultUsuarioId = objectIdSchema.safeParse(req.params.usuarioId);
    const resultPedidoId = objectIdSchema.safeParse(req.params.pedidoId);
    
    if (!resultUsuarioId.success) {
      return res.status(400).json({ 
        error: "ID de usuario inválido", 
        details: resultUsuarioId.error.errors 
      });
    }

    if (!resultPedidoId.success) {
      return res.status(400).json({ 
        error: "ID de pedido inválido", 
        details: resultPedidoId.error.errors 
      });
    }

    this.pedidoService.obtenerPedidoPorUsuario(resultUsuarioId.data, resultPedidoId.data)
      .then(pedido => res.json(pedido))
      .catch(next);
  }

  listarNotificaciones(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    const { page = 1, limit = 10 } = req.query;

    this.notificacionService.listarTodasPorUsuario(resultId.data, page, limit)
      .then(resultado => res.json(resultado))
      .catch(next);
  }

  obtenerNotificacionEspecifica(req, res, next) {
    const resultUsuarioId = objectIdSchema.safeParse(req.params.usuarioId);
    const resultNotificacionId = objectIdSchema.safeParse(req.params.notificacionId);
    
    if (!resultUsuarioId.success) {
      return res.status(400).json({ 
        error: "ID de usuario inválido", 
        details: resultUsuarioId.error.errors 
      });
    }

    if (!resultNotificacionId.success) {
      return res.status(400).json({ 
        error: "ID de notificación inválido", 
        details: resultNotificacionId.error.errors 
      });
    }

    this.notificacionService.obtenerPorUsuario(resultUsuarioId.data, resultNotificacionId.data)
      .then(notificacion => res.json(notificacion))
      .catch(next);
  }

  listarNotificacionesNoLeidas(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    const { page = 1, limit = 10 } = req.query;

    this.notificacionService.listarNoLeidasPorUsuario(resultId.data, page, limit)
      .then(resultado => res.json(resultado))
      .catch(next);
  }

  listarNotificacionesLeidas(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    const { page = 1, limit = 10 } = req.query;

    this.notificacionService.listarLeidasPorUsuario(resultId.data, page, limit)
      .then(resultado => res.json(resultado))
      .catch(next);
  }

  agregarRol(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    const { rol } = req.body;
    if (!rol) {
      return res.status(400).json({ error: "Rol requerido en el body" });
    }

    this.usuarioService.agregarRol(resultId.data, rol)
      .then(usuario => {
        const token = authService.generarToken(usuario);
        res.json({ 
          ...usuario.toJSON(), 
          token 
        });
      })
      .catch(next);
  }

  removerRol(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    const { rol } = req.body;
    if (!rol) {
      return res.status(400).json({ error: "Rol requerido en el body" });
    }

    this.usuarioService.removerRol(resultId.data, rol)
      .then(usuario => res.json(usuario))
      .catch(next);
  }

  cambiarRolActivo(req, res, next) {
    const resultId = objectIdSchema.safeParse(req.params.id);
    if (!resultId.success) {
      return res.status(400).json({ 
        error: "ID inválido", 
        details: resultId.error.errors 
      });
    }

    const { rolActivo } = req.body;
    if (!rolActivo) {
      return res.status(400).json({ error: "rolActivo requerido en el body" });
    }

    this.usuarioService.cambiarRolActivo(resultId.data, rolActivo)
      .then(usuario => {
        const token = authService.generarToken(usuario);
        res.json({ 
          ...usuario.toJSON(), 
          token 
        });
      })
      .catch(next);
  }
}

export default new UsuarioController(usuarioService, pedidoService, notificacionService);
export { UsuarioController };
