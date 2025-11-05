const db = require('../config/database');

class Pago {
  static crear(pago, callback) {
    const { cliente_id, fecha, monto, tipo_pago, observaciones } = pago;
    const sql = `INSERT INTO pagos (cliente_id, fecha, monto, tipo_pago, observaciones) 
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [cliente_id, fecha, monto, tipo_pago, observaciones], function(err) {
      callback(err, this.lastID);
    });
  }

  static obtenerPorCliente(clienteId, callback) {
    const sql = `SELECT p.*, c.nombre as cliente_nombre 
                FROM pagos p 
                JOIN clientes c ON p.cliente_id = c.id 
                WHERE p.cliente_id = ? 
                ORDER BY p.fecha DESC`;
    
    db.all(sql, [clienteId], callback);
  }

  static obtenerTodos(callback) {
    const sql = `SELECT p.*, c.nombre as cliente_nombre 
                FROM pagos p 
                JOIN clientes c ON p.cliente_id = c.id 
                ORDER BY p.fecha DESC`;
    
    db.all(sql, [], callback);
  }

  static eliminar(id, callback) {
    const sql = 'DELETE FROM pagos WHERE id = ?';
    db.run(sql, [id], callback);
  }

  static obtenerEstadisticas(callback) {
    const sql = `
      SELECT 
        (SELECT COUNT(*) FROM clientes) as total_clientes,
        (SELECT COUNT(*) FROM clientes WHERE estado = 'activo') as clientes_activos,
        (SELECT COALESCE(SUM(monto), 0) FROM pagos WHERE date(fecha) = date('now')) as pagos_hoy,
        (SELECT COALESCE(SUM(monto), 0) FROM pagos WHERE strftime('%Y-%m', fecha) = strftime('%Y-%m', 'now')) as ingresos_mes
    `;
    
    db.get(sql, [], callback);
  }
}

module.exports = Pago;
