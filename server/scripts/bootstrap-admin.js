require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

async function main() {
  const { DATABASE_URL, ADMIN_BOOTSTRAP_USERNAME: username, ADMIN_BOOTSTRAP_PASSWORD: password } = process.env;
  if (!DATABASE_URL || !username || !password || password.length < 12) throw new Error('Define DATABASE_URL, ADMIN_BOOTSTRAP_USERNAME y ADMIN_BOOTSTRAP_PASSWORD (mínimo 12 caracteres).');
  const pool = new Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
  await pool.query(fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8'));
  const hash = await bcrypt.hash(password, 12);
  const result = await pool.query(`INSERT INTO users (username, password_hash, name, role) VALUES ($1, $2, $3, 'admin') ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin', active = TRUE, temporary_password = FALSE RETURNING username`, [username.toLowerCase(), hash, 'Administración']);
  console.log(`Administrador listo: ${result.rows[0].username}`);
  await pool.end();
}

main().catch(error => { console.error(error.message); process.exit(1); });
