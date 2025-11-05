const express = require('express');
const router = express.Router();
const NotificacionesManager = require('../utils/notificaciones');

const notificacionesManager = new NotificacionesManager();

// Obtener clientes con deudas vencidas
router.get('/deudas-vencidas', async (req, res) => {
  try {
    const clientes = await notificacionesManager.getClientesConDeudasVencidas();
    res.json({ success: true, clientes });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Error obteniendo notificaciones' 
    });
  }
});

// Obtener resumen para dashboard
router.get('/resumen', async (req, res) => {
  try {
    const resumen = await notificacionesManager.getResumenNotificaciones();
    res.json({ success: true, resumen });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Error obteniendo resumen' 
    });
  }
});

// Marcar notificación como vista
router.post('/marcar-vista/:clienteId', async (req, res) => {
  try {
    await notificacionesManager.marcarComoVista(req.params.clienteId);
    res.json({ success: true, message: 'Notificación marcada como vista' });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Error marcando notificación' 
    });
  }
});

module.exports = router;