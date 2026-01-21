import express from "express";
import morgan from "morgan";

import pedidoRoutes from "./pedidoRoutes.js";
import productoRoutes from "./productoRoutes.js";
import usuarioRoutes from "./usuarioRoutes.js";
import notificacionRoutes from "./notificacionRoutes.js";
import authRoutes from "./authRoutes.js";
import healthRoutes from "./healthRoutes.js";
import metodoPagoRoutes from "./metodoPagoRoutes.js";
import categoriaRoutes from "./categoriaRoutes.js";


const router = express.Router();
router.use(morgan("dev"));
router.use('/auth', authRoutes);
router.use('/pedidos', pedidoRoutes);
router.use('/productos', productoRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/notificaciones', notificacionRoutes);
router.use('/health-check', healthRoutes);
router.use('/metodos-pago', metodoPagoRoutes);
router.use('/categorias', categoriaRoutes);


export default router;

