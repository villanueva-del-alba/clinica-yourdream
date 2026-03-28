const express = require('express');
const multer = require('multer');
const session = require('express-session');
const bcrypt = require('bcryptjs'); // ✅ Usamos bcryptjs
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 🔐 Contraseña: 145693
const HASHED_PASSWORD = bcrypt.hashSync('145693', 10);

app.use(express.json());
app.use(express.static(__dirname));

// Crear carpeta uploads si no existe
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// Configuración de sesión
app.use(session({
  secret: '13678xvj',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 1000 * 60 * 30
  }
}));

// Middleware de protección
function authMiddleware(req, res, next) {
  if (req.session.authenticated) next();
  else res.status(403).send('No autorizado');
}

// Login
app.post('/login', async (req, res) => {
  const { password } = req.body;
  const match = await bcrypt.compare(password, HASHED_PASSWORD);
  if (match) {
    req.session.authenticated = true;
    res.json({ success: true });
  } else {
    res.json({ success: false });
  }
});

// Logout
app.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// PDF protegido
app.get('/ficha', authMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, 'ficha.pdf'));
});

// Subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

app.post('/upload', authMiddleware, upload.single('file'), (req, res) => {
  res.json({ message: 'Archivo subido correctamente' });
});

// Iniciar servidor
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));