const db = require('../config/database');

class NotificacionesManager {
  // Obtener clientes con deudas vencidas (más de 5 días sin pagar)
  getClientesConDeudasVencidas() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          c.id,
          c.nombre,
          c.telefono,
          c.monto_mensual,
          (c.monto_mensual - COALESCE((
            SELECT SUM(p.monto) 
            FROM pagos p 
            WHERE p.cliente_id = c.id 
            AND strftime('%Y-%m', p.fecha) = strftime('%Y-%m', 'now')
          ), 0)) as deuda_actual,
          MAX(p.fecha) as ultimo_pago,
          JULIANDAY('now') - JULIANDAY(COALESCE(MAX(p.fecha), date('now', '-30 days'))) as dias_sin_pagar
        FROM clientes c
        LEFT JOIN pagos p ON c.id = p.cliente_id
        WHERE c.estado = 'activo'
        GROUP BY c.id
        HAVING deuda_actual > 0 AND dias_sin_pagar > 5
        ORDER BY dias_sin_pagar DESC
      `;

      db.all(sql, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // Obtener resumen de notificaciones para el dashboard
  getResumenNotificaciones() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          COUNT(*) as total_clientes,
          SUM(CASE WHEN deuda > 0 THEN 1 ELSE 0 END) as clientes_con_deuda,
          SUM(CASE WHEN deuda > 0 AND dias_sin_pagar > 5 THEN 1 ELSE 0 END) as clientes_vencidos,
          SUM(CASE WHEN deuda > 0 AND dias_sin_pagar > 10 THEN 1 ELSE 0 END) as clientes_criticos
        FROM (
          SELECT 
            c.id,
            (c.monto_mensual - COALESCE((
              SELECT SUM(p.monto) 
              FROM pagos p 
              WHERE p.cliente_id = c.id 
              AND strftime('%Y-%m', p.fecha) = strftime('%Y-%m', 'now')
            ), 0)) as deuda,
            JULIANDAY('now') - JULIANDAY(COALESCE(MAX(p.fecha), date('now', '-30 days'))) as dias_sin_pagar
          FROM clientes c
          LEFT JOIN pagos p ON c.id = p.cliente_id
          WHERE c.estado = 'activo'
          GROUP BY c.id
        )
      `;

      db.get(sql, [], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  // Marcar notificación como vista
  marcarComoVista(clienteId) {
    return new Promise((resolve, reject) => {
      // Aquí podrías guardar en una tabla de notificaciones_vistas
      // Por ahora simplemente retornamos éxito
      resolve({ success: true });
    });
  }
}

module.exports = NotificacionesManager;