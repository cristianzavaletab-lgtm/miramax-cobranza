const express = require('express');
const router = express.Router();
const Pago = require('../models/Pago');

// Obtener todos los pagos
router.get('/', (req, res) => {
  Pago.obtenerTodos((err, pagos) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(pagos);
  });
});

// Obtener pagos por cliente
router.get('/cliente/:clienteId', (req, res) => {
  Pago.obtenerPorCliente(req.params.clienteId, (err, pagos) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(pagos);
  });
});

// Crear nuevo pago
router.post('/', (req, res) => {
  const { cliente_id, fecha, monto, tipo_pago, observaciones } = req.body;
  
  if (!cliente_id || !fecha || !monto || !tipo_pago) {
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  }

  Pago.crear(req.body, (err, id) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id, message: 'Pago registrado exitosamente' });
  });
});

// Eliminar pago
router.delete('/:id', (req, res) => {
  Pago.eliminar(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Pago eliminado exitosamente' });
  });
});

// Obtener estadísticas
router.get('/estadisticas/totales', (req, res) => {
  Pago.obtenerEstadisticas((err, stats) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(stats);
  });
});

module.exports = router;