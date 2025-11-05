const express = require('express');
const cors = require('cors');
const path = require('path');
const AutoBackup = require('./utils/autoBackup');

const app = express();
const PORT = process.env.PORT || 5000;

// Configurar CORS para producción
const allowedOrigins = [
  'http://localhost:3000',
  'https://miramax-frontend.onrender.com'
];

app.use(cors({
  origin: function (origin, callback) {
    // Permitir requests sin origin (como mobile apps o curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.json());

// Iniciar backup automático (solo si no estamos en test)
if (process.env.NODE_ENV !== 'test') {
  const autoBackup = new AutoBackup();
  autoBackup.start();
}

// Rutas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/clientes', require('./routes/clientes'));
app.use('/api/pagos', require('./routes/pagos'));
app.use('/api/reportes', require('./routes/reportes'));
app.use('/api/backup', require('./routes/backup'));
app.use('/api/notificaciones', require('./routes/notificaciones'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Servir frontend en producción
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});