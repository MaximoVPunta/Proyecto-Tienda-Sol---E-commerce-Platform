import express from "express";
import AuthController from '../controllers/authController.js';
import { autenticar } from '../middelware/autenticacion.js';

const router = express.Router();

// Rutas públicas (sin autenticación)
router.post("/registro", (req, res, next) => 
  AuthController.registrar(req, res, next)
);

router.post("/login", (req, res, next) => 
  AuthController.login(req, res, next)
);

// Rutas protegidas (requieren autenticación)
router.post("/cambiar-password", autenticar, (req, res, next) => 
  AuthController.cambiarPassword(req, res, next)
);

router.get("/perfil", autenticar, (req, res, next) => 
  AuthController.obtenerPerfil(req, res, next)
);

router.post("/refresh", autenticar, (req, res, next) => 
  AuthController.refreshToken(req, res, next)
);

export default router;
