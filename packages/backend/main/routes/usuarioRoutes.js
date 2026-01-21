import express from "express";
import UsuarioController from '../controllers/usuarioController.js';
import { autenticar, autorizarRoles, autorizarPropietarioOAdmin } from '../middelware/autenticacion.js';

const router = express.Router();

// Rutas protegidas - requieren autenticación

// Solo admins pueden listar todos los usuarios
router.get("/", autenticar, autorizarRoles('ADMIN'), (req, res, next) => 
  UsuarioController.listar(req, res, next)
);

// Gestión de roles
router.patch("/:id/agregar-rol", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.agregarRol(req, res, next)
);

router.patch("/:id/cambiar-rol-activo", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.cambiarRolActivo(req, res, next)
);

router.delete("/:id/remover-rol", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.removerRol(req, res, next)
);

// Rutas de notificaciones
router.get("/:id/notificaciones/no-leidas", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.listarNotificacionesNoLeidas(req, res, next)
);

router.get("/:id/notificaciones/leidas", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.listarNotificacionesLeidas(req, res, next)
);

router.get("/:usuarioId/notificaciones/:notificacionId", autenticar, autorizarPropietarioOAdmin('usuarioId'), (req, res, next) => 
  UsuarioController.obtenerNotificacionEspecifica(req, res, next)
);

router.get("/:id/notificaciones", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.listarNotificaciones(req, res, next)
);

// Rutas de pedidos
router.get("/:usuarioId/pedidos/:pedidoId", autenticar, autorizarPropietarioOAdmin('usuarioId'), (req, res, next) => 
  UsuarioController.obtenerPedidoEspecifico(req, res, next)
);

router.get("/:id/pedidos", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.listarPedidos(req, res, next)
);

// Obtener usuario por ID
router.get("/:id", autenticar, autorizarPropietarioOAdmin('id'), (req, res, next) => 
  UsuarioController.obtenerPorId(req, res, next)
);

// Eliminar usuario (solo admins)
router.delete("/:id", autenticar, autorizarRoles('ADMIN'), (req, res, next) => 
  UsuarioController.eliminar(req, res, next)
);

export default router;
