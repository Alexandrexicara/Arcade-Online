CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'player' CHECK (role IN ('player','admin')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS games (
  id BIGSERIAL PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Arcade',
  description TEXT NOT NULL DEFAULT '',
  cover_url TEXT,
  emulator_core VARCHAR(80),
  rom_url TEXT,
  rom_license VARCHAR(80),
  status VARCHAR(24) NOT NULL DEFAULT 'coming_soon' CHECK (status IN ('playable','coming_soon','disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(40) NOT NULL,
  provider_reference VARCHAR(180),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'BRL',
  status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','cancelled','expired','failed')),
  started_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_status ON subscriptions(user_id, status);
CREATE INDEX IF NOT EXISTS idx_users_email_lower ON users(LOWER(email));

INSERT INTO games (slug,title,category,description,emulator_core,status)
VALUES ('street-fighter','Street Fighter','Luta','Primeiro jogo prioritário da plataforma. A publicação depende de autorização para hospedar e distribuir a ROM.','arcade','coming_soon')
ON CONFLICT (slug) DO NOTHING;