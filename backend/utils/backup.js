const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

class BackupManager {
  constructor() {
    this.backupDir = path.join(__dirname, '..', 'backups');
    this.ensureBackupDir();
  }

  ensureBackupDir() {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  createBackup() {
    return new Promise((resolve, reject) => {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFile = path.join(this.backupDir, `backup-${timestamp}.sqlite`);
      const sourceDb = path.join(__dirname, '..', 'database.sqlite');

      // Copiar archivo de base de datos
      fs.copyFile(sourceDb, backupFile, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log(`✅ Backup creado: ${backupFile}`);
          resolve(backupFile);
        }
      });
    });
  }

  // Limpiar backups antiguos (mantener solo los últimos 7 días)
  cleanupOldBackups() {
    const files = fs.readdirSync(this.backupDir);
    const now = Date.now();
    const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);

    files.forEach(file => {
      const filePath = path.join(this.backupDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.mtimeMs < sevenDaysAgo) {
        fs.unlinkSync(filePath);
        console.log(`🗑️ Backup eliminado: ${file}`);
      }
    });
  }

  // Listar backups disponibles
  listBackups() {
    try {
      const files = fs.readdirSync(this.backupDir)
        .filter(file => file.endsWith('.sqlite'))
        .map(file => {
          const filePath = path.join(this.backupDir, file);
          const stats = fs.statSync(filePath);
          return {
            filename: file,
            path: filePath,
            size: (stats.size / 1024 / 1024).toFixed(2) + ' MB',
            date: stats.mtime
          };
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      return files;
    } catch (error) {
      return [];
    }
  }

  // Restaurar desde backup
  restoreBackup(backupFilename) {
    return new Promise((resolve, reject) => {
      const backupPath = path.join(this.backupDir, backupFilename);
      const targetDb = path.join(__dirname, '..', 'database.sqlite');

      // Hacer backup de la base actual antes de restaurar
      const currentBackup = path.join(this.backupDir, `pre-restore-${Date.now()}.sqlite`);
      fs.copyFileSync(targetDb, currentBackup);

      // Restaurar desde backup
      fs.copyFile(backupPath, targetDb, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log(`🔄 Base de datos restaurada desde: ${backupFilename}`);
          resolve();
        }
      });
    });
  }
}

module.exports = BackupManager;