const express = require('express');
const router = express.Router();
const Cliente = require('../models/Cliente');

// Obtener todos los clientes
router.get('/', (req, res) => {
  Cliente.obtenerTodos((err, clientes) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(clientes);
  });
});

// Obtener cliente por ID
router.get('/:id', (req, res) => {
  Cliente.obtenerPorId(req.params.id, (err, cliente) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(cliente);
  });
});

// Crear nuevo cliente
router.post('/', (req, res) => {
  const { nombre, direccion, telefono, monto_mensual, estado } = req.body;
  
  if (!nombre || !monto_mensual) {
    return res.status(400).json({ error: 'Nombre y monto mensual son requeridos' });
  }

  Cliente.crear(req.body, (err, id) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id, message: 'Cliente creado exitosamente' });
  });
});

// Actualizar cliente
router.put('/:id', (req, res) => {
  Cliente.actualizar(req.params.id, req.body, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cliente actualizado exitosamente' });
  });
});

// Eliminar cliente
router.delete('/:id', (req, res) => {
  Cliente.eliminar(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cliente eliminado exitosamente' });
  });
});

module.exports = router;