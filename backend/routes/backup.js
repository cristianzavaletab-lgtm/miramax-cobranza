const express = require('express');
const router = express.Router();
const BackupManager = require('../utils/backup');
const fs = require('fs');
const path = require('path');

const backupManager = new BackupManager();

// Crear backup manual
router.post('/create', async (req, res) => {
  try {
    const backupFile = await backupManager.createBackup();
    res.json({ 
      success: true, 
      message: 'Backup creado exitosamente',
      file: path.basename(backupFile)
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Error creando backup: ' + error.message 
    });
  }
});

// Listar backups
router.get('/list', (req, res) => {
  try {
    const backups = backupManager.listBackups();
    res.json({ success: true, backups });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Error listando backups' 
    });
  }
});

// Descargar backup
router.get('/download/:filename', (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(backupManager.backupDir, filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Backup no encontrado' });
    }

    res.download(filePath, filename, (err) => {
      if (err) {
        console.error('Error descargando backup:', err);
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error descargando backup' });
  }
});

// Restaurar backup
router.post('/restore/:filename', async (req, res) => {
  try {
    await backupManager.restoreBackup(req.params.filename);
    res.json({ 
      success: true, 
      message: 'Base de datos restaurada exitosamente' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Error restaurando backup: ' + error.message 
    });
  }
});

// Configuración de backup automático
router.get('/config', (req, res) => {
  res.json({
    autoBackup: true,
    backupInterval: '24 hours', // Cada 24 horas
    keepBackups: '7 days', // Mantener 7 días
    backupLocation: backupManager.backupDir
  });
});

module.exports = router;