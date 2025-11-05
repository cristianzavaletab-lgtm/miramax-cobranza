const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Crear tablas
db.serialize(() => {
  // Tabla de usuarios para login
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  )`);

  // Tabla de clientes
  db.run(`CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    direccion TEXT,
    telefono TEXT,
    monto_mensual REAL NOT NULL,
    estado TEXT DEFAULT 'activo',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Tabla de pagos
  db.run(`CREATE TABLE IF NOT EXISTS pagos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente_id INTEGER NOT NULL,
    fecha DATE NOT NULL,
    monto REAL NOT NULL,
    tipo_pago TEXT NOT NULL,
    observaciones TEXT,
    FOREIGN KEY (cliente_id) REFERENCES clientes (id)
  )`);

  // Insertar usuario por defecto
  const bcrypt = require('bcryptjs');
  const passwordHash = bcrypt.hashSync('admin123', 10);
  
  db.run(`INSERT OR IGNORE INTO usuarios (usuario, password) VALUES (?, ?)`, 
    ['admin', passwordHash]);
});

module.exports = db;