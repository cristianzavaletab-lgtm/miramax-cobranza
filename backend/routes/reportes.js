const express = require('express');
const router = express.Router();
const db = require('../config/database');
const ExcelJS = require('exceljs');

// Reporte de clientes con deudas
router.get('/clientes-deudas', async (req, res) => {
  try {
    const sql = `
      SELECT 
        c.nombre,
        c.telefono,
        c.monto_mensual,
        c.estado,
        (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
         WHERE p.cliente_id = c.id AND strftime('%Y-%m', p.fecha) = strftime('%Y-%m', 'now')) as pagos_mes,
        (c.monto_mensual - (SELECT COALESCE(SUM(p.monto), 0) FROM pagos p 
         WHERE p.cliente_id = c.id AND strftime('%Y-%m', p.fecha) = strftime('%Y-%m', 'now'))) as deuda
      FROM clientes c
      WHERE c.estado = 'activo'
      ORDER BY deuda DESC
    `;

    db.all(sql, [], async (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Crear workbook de Excel
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Clientes con Deudas');

      // Agregar headers
      worksheet.columns = [
        { header: 'Nombre', key: 'nombre', width: 30 },
        { header: 'Teléfono', key: 'telefono', width: 15 },
        { header: 'Monto Mensual', key: 'monto_mensual', width: 15 },
        { header: 'Pagos del Mes', key: 'pagos_mes', width: 15 },
        { header: 'Deuda Actual', key: 'deuda', width: 15 },
        { header: 'Estado', key: 'estado', width: 12 }
      ];

      // Agregar datos
      rows.forEach(row => {
        worksheet.addRow(row);
      });

      // Estilizar headers
      worksheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE6E6FA' }
        };
      });

      // Configurar respuesta
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=clientes_deudas.xlsx');

      await workbook.xlsx.write(res);
      res.end();
    });
  } catch (error) {
    res.status(500).json({ error: 'Error generando reporte' });
  }
});

// Reporte de pagos del mes
router.get('/pagos-mensuales', async (req, res) => {
  try {
    const { mes, año } = req.query;
    
    let sql = `
      SELECT 
        p.fecha,
        c.nombre as cliente,
        p.monto,
        p.tipo_pago,
        p.observaciones
      FROM pagos p
      JOIN clientes c ON p.cliente_id = c.id
    `;

    const params = [];
    
    if (mes && año) {
      sql += ` WHERE strftime('%Y-%m', p.fecha) = ?`;
      params.push(`${año}-${mes.toString().padStart(2, '0')}`);
    } else {
      sql += ` WHERE strftime('%Y-%m', p.fecha) = strftime('%Y-%m', 'now')`;
    }

    sql += ` ORDER BY p.fecha DESC`;

    db.all(sql, params, async (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Pagos Mensuales');

      worksheet.columns = [
        { header: 'Fecha', key: 'fecha', width: 12 },
        { header: 'Cliente', key: 'cliente', width: 30 },
        { header: 'Monto', key: 'monto', width: 15 },
        { header: 'Tipo Pago', key: 'tipo_pago', width: 15 },
        { header: 'Observaciones', key: 'observaciones', width: 30 }
      ];

      rows.forEach(row => {
        worksheet.addRow({
          ...row,
          fecha: new Date(row.fecha).toLocaleDateString('es-ES')
        });
      });

      // Agregar total
      const total = rows.reduce((sum, row) => sum + parseFloat(row.monto), 0);
      worksheet.addRow([]);
      worksheet.addRow({
        fecha: 'TOTAL:',
        monto: total
      });

      worksheet.getRow(1).eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE6F6E6' }
        };
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=pagos_mensuales.xlsx');

      await workbook.xlsx.write(res);
      res.end();
    });
  } catch (error) {
    res.status(500).json({ error: 'Error generando reporte' });
  }
});

module.exports = router;