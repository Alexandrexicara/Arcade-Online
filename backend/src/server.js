import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool, initializeDatabase } from './db.js';

const app = express();
const PORT = Number(process.env.PORT || 10000);
const JWT_SECRET = process.env.JWT_SECRET;
const allowedOrigins = (process.env.FRONTEND_URL || '').split(',').map(v => v.trim()).filter(Boolean);

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET precisa ter pelo menos 32 caracteres.');
}

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origem não autorizada pelo CORS.'));
  },
  credentials: true
}));
app.use(express.json({ limit: '32kb' }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: 'draft-7', legacyHeaders: false });
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72)
});
const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72)
});

function createToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, JWT_SECRET, { expiresIn: '7d', issuer: 'arcade-online' });
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Faça login para continuar.' });
  try {
    req.auth = jwt.verify(token, JWT_SECRET, { issuer: 'arcade-online' });
    next();
  } catch {
    return res.status(401).json({ error: 'Sessão inválida ou expirada.' });
  }
}

app.get('/healthz', (_req, res) => res.json({ ok: true, service: 'arcade-online-api' }));

app.post('/api/auth/register', authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Confira nome, e-mail e senha (mínimo de 8 caracteres).' });
    const name = parsed.data.name;
    const email = parsed.data.email.toLowerCase();
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const result = await pool.query(
      'INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) RETURNING id,name,email,role,status,created_at',
      [name, email, passwordHash]
    );
    const user = result.rows[0];
    return res.status(201).json({ token: createToken(user), user });
  } catch (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'Este e-mail já possui cadastro.' });
    next(error);
  }
});

app.post('/api/auth/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Informe um e-mail válido e uma senha.' });
    const result = await pool.query(
      'SELECT id,name,email,password_hash,role,status,created_at FROM users WHERE LOWER(email)=LOWER($1) LIMIT 1',
      [parsed.data.email]
    );
    const user = result.rows[0];
    if (!user || user.status !== 'active' || !(await bcrypt.compare(parsed.data.password, user.password_hash))) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }
    delete user.password_hash;
    return res.json({ token: createToken(user), user });
  } catch (error) { next(error); }
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id,name,email,role,status,created_at FROM users WHERE id=$1 AND status=$2',
      [req.auth.sub, 'active']
    );
    if (!result.rowCount) return res.status(401).json({ error: 'Conta indisponível.' });
    res.json({ user: result.rows[0] });
  } catch (error) { next(error); }
});

app.get('/api/games', async (_req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id,slug,title,category,description,cover_url,status FROM games WHERE status <> 'disabled' ORDER BY id"
    );
    res.json({ games: result.rows });
  } catch (error) { next(error); }
});

app.get('/api/account', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT status,provider,amount_cents,currency,started_at,expires_at FROM subscriptions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1',
      [req.auth.sub]
    );
    res.json({ membership: result.rows[0] || null, paymentConfigured: false, message: 'A contribuição de manutenção será ativada depois da definição do valor e do meio de pagamento.' });
  } catch (error) { next(error); }
});

app.post('/api/payments/checkout', requireAuth, async (_req, res) => {
  return res.status(503).json({
    error: 'Pagamento ainda não configurado.',
    message: 'A plataforma não cobrará ninguém até que o valor da contribuição e o provedor de pagamento sejam definidos.'
  });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (res.headersSent) return;
  res.status(500).json({ error: 'Erro interno. Tente novamente.' });
});

await initializeDatabase();
app.listen(PORT, '0.0.0.0', () => console.log(`Arcade Online API listening on ${PORT}`));