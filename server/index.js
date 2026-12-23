require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const { v2: cloudinary } = require('cloudinary');

const app = express();
const port = Number(process.env.PORT || 10000);
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true }));
app.use(express.json({ limit: '1mb' }));

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Token requerido' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query('SELECT id, username, name, avatar_url, role, active, temporary_password FROM users WHERE id = $1', [payload.sub]);
    if (!result.rows[0] || !result.rows[0].active) return res.status(401).json({ error: 'Cuenta inactiva' });
    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Sesión inválida o expirada' });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Se requiere una cuenta administrativa' });
  next();
}

app.get('/health', (_req, res) => res.json({ ok: true, service: 'outfitplanner-api' }));

app.post('/api/auth/login', async (req, res) => {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const result = await pool.query('SELECT * FROM users WHERE LOWER(username) = $1', [username]);
    const user = result.rows[0];
    if (!user || !user.active || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    return res.json({ token: signToken(user), user: { id: user.id, username: user.username, name: user.name, avatar: user.avatar_url, role: user.role, temporary: user.temporary_password, active: user.active } });
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo iniciar sesión' });
  }
});

app.get('/api/auth/me', auth, (req, res) => res.json({ user: { id: req.user.id, username: req.user.username, name: req.user.name, avatar: req.user.avatar_url, role: req.user.role, temporary: req.user.temporary_password, active: req.user.active } }));

app.patch('/api/auth/profile', auth, async (req, res) => {
  const name = String(req.body.name || req.user.name).trim();
  const username = String(req.body.username || req.user.username).trim().toLowerCase();
  const avatar = req.body.avatar === undefined ? req.user.avatar_url : (req.body.avatar || null);
  const password = String(req.body.password || '');
  if (!name || !username || (password && password.length < 10)) return res.status(400).json({ error: 'Datos inválidos; una nueva contraseña debe tener al menos 10 caracteres' });
  try {
    const hash = password ? await bcrypt.hash(password, 12) : null;
    const result = await pool.query('UPDATE users SET name = $1, username = $2, avatar_url = $3, password_hash = COALESCE($4, password_hash), temporary_password = CASE WHEN $4 IS NULL THEN temporary_password ELSE FALSE END WHERE id = $5 RETURNING id, username, name, avatar_url, role, active, temporary_password', [name, username, avatar, hash, req.user.id]);
    const user = result.rows[0];
    res.json({ user: { id: user.id, username: user.username, name: user.name, avatar: user.avatar_url, role: user.role, active: user.active, temporary: user.temporary_password } });
  } catch (error) { res.status(409).json({ error: 'Ese nombre de usuario ya está en uso' }); }
});

app.post('/api/media/signature', auth, (req, res) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return res.status(503).json({ error: 'Cloudinary no está configurado en el backend' });
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `outfitplanner/${req.user.id}`;
  const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, process.env.CLOUDINARY_API_SECRET);
  res.json({ timestamp, folder, signature, apiKey: process.env.CLOUDINARY_API_KEY, cloudName: process.env.CLOUDINARY_CLOUD_NAME });
});

app.post('/api/media/delete', auth, async (req, res) => {
  const publicId = String(req.body.publicId || '');
  if (!publicId || (!publicId.startsWith(`outfitplanner/${req.user.id}/`) && req.user.role !== 'admin')) return res.status(403).json({ error: 'Imagen no autorizada' });
  try { const result = await cloudinary.uploader.destroy(publicId, { invalidate: true }); return res.json(result); } catch (error) { return res.status(500).json({ error: 'No se pudo eliminar la imagen' }); }
});

app.get('/api/admin/users', auth, adminOnly, async (_req, res) => {
  const result = await pool.query('SELECT id, username, name, avatar_url, role, active, temporary_password, created_at FROM users ORDER BY created_at DESC');
  res.json({ users: result.rows });
});

app.post('/api/admin/users', auth, adminOnly, async (req, res) => {
  const username = String(req.body.username || '').trim().toLowerCase();
  const name = String(req.body.name || '').trim();
  const password = String(req.body.password || '');
  if (!username || !name || password.length < 10) return res.status(400).json({ error: 'Nombre, usuario y contraseña de al menos 10 caracteres son requeridos' });
  try {
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query('INSERT INTO users (username, password_hash, name, role) VALUES ($1, $2, $3, \'user\') RETURNING id, username, name, role, active', [username, hash, name]);
    res.status(201).json({ user: result.rows[0] });
  } catch (error) { res.status(409).json({ error: 'El nombre de usuario ya existe' }); }
});

app.post('/api/admin/users/:id/reset-password', auth, adminOnly, async (req, res) => {
  const provisional = String(req.body.password || '');
  if (provisional.length < 10) return res.status(400).json({ error: 'La contraseña provisional debe tener al menos 10 caracteres' });
  const hash = await bcrypt.hash(provisional, 12);
  const result = await pool.query('UPDATE users SET password_hash = $1, temporary_password = TRUE WHERE id = $2 AND role = \'user\' RETURNING id, username', [hash, req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json({ user: result.rows[0], message: 'Contraseña provisional creada. Entrégala por un canal seguro.' });
});

app.listen(port, () => console.log(`OutfitPlanner API escuchando en ${port}`));
