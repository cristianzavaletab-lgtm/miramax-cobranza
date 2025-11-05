const BackupManager = require('./backup');

class AutoBackup {
  constructor() {
    this.backupManager = new BackupManager();
    this.interval = null;
  }

  start() {
    // Crear backup cada 24 horas
    this.interval = setInterval(() => {
      this.createScheduledBackup();
    }, 24 * 60 * 60 * 1000); // 24 horas

    // También crear backup al iniciar
    this.createScheduledBackup();
    
    console.log('🔄 Sistema de backup automático iniciado');
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      console.log('⏹️ Sistema de backup automático detenido');
    }
  }

  async createScheduledBackup() {
    try {
      await this.backupManager.createBackup();
      this.backupManager.cleanupOldBackups();
    } catch (error) {
      console.error('❌ Error en backup automático:', error);
    }
  }
}

module.exports = AutoBackup;