import express from 'express';
import metodoPagoController from '../controllers/metodoPagoController.js';
import { autenticar } from '../middelware/autenticacion.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(autenticar);

router.post('/', metodoPagoController.agregar);

router.get('/', metodoPagoController.listar);

router.get('/predeterminado', metodoPagoController.obtenerPredeterminado);

router.get('/estadisticas', metodoPagoController.obtenerEstadisticas);

router.delete('/limpiar-vencidos', metodoPagoController.limpiarVencidos);

router.get('/:id', metodoPagoController.obtenerPorId);

router.put('/:id/predeterminado', metodoPagoController.establecerPredeterminado);

router.delete('/:id', metodoPagoController.eliminar);

export default router;
