import express from "express";
import NotificacionesController from '../controllers/notificacionController.js';
import { autenticar } from '../middelware/autenticacion.js';

const router = express.Router();

// Todas las rutas de notificaciones requieren autenticación
router.use(autenticar);

router.patch("/:id/leida", (req, res, next) => 
  NotificacionesController.marcarComoLeida(req, res, next)
);

export default router;
