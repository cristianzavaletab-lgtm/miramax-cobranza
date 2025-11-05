const db = require('../config/database');

class Cliente {
  static crear(cliente, callback) {
    const { nombre, direccion, telefono, monto_mensual, estado } = cliente;
    const sql = `INSERT INTO clientes (nombre, direccion, telefono, monto_mensual, estado) 
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [nombre, direccion, telefono, monto_mensual, estado], function(err) {
      callback(err, this.lastID);
    });
  }

  static obtenerTodos(callback) {
    const sql = `SELECT c.*, 
                (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
                 WHERE p.cliente_id = c.id AND strftime('%Y-%m', p.fecha) = strftime('%Y-%m', 'now')) as pagos_mes_actual,
                (c.monto_mensual - (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
                 WHERE p.cliente_id = c.id AND strftime('%Y-%m', p.fecha) = strftime('%Y-%m', 'now'))) as deuda_actual
                FROM clientes c ORDER BY c.nombre`;
    
    db.all(sql, [], callback);
  }

  static obtenerPorId(id, callback) {
    const sql = 'SELECT * FROM clientes WHERE id = ?';
    db.get(sql, [id], callback);
  }

  static actualizar(id, cliente, callback) {
    const { nombre, direccion, telefono, monto_mensual, estado } = cliente;
    const sql = `UPDATE clientes SET nombre = ?, direccion = ?, telefono = ?, 
                 monto_mensual = ?, estado = ? WHERE id = ?`;
    
    db.run(sql, [nombre, direccion, telefono, monto_mensual, estado, id], callback);
  }

  static eliminar(id, callback) {
    const sql = 'DELETE FROM clientes WHERE id = ?';
    db.run(sql, [id], callback);
  }
}

module.exports = Cliente;
