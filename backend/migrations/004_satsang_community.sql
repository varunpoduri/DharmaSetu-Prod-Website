-- Migration 004: Satsang Community (R8) — circles, memberships, posts, replies, chat, reports.
-- PostgreSQL (13+ for gen_random_uuid). In SQLite dev mode the driver creates these
-- collections on first use. There is deliberately no seed data: every row is member-written.

CREATE TABLE IF NOT EXISTS satsang_circles (
  id                BIGSERIAL PRIMARY KEY,
  name              TEXT NOT NULL,
  description       TEXT NOT NULL DEFAULT '',
  visibility        TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  invite_code       TEXT,
  created_by        BIGINT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_activity_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  extra             JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_satsang_circles_name ON satsang_circles (LOWER(name));

CREATE TABLE IF NOT EXISTS satsang_members (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  circle_id   BIGINT NOT NULL REFERENCES satsang_circles(id) ON DELETE CASCADE,
  user_id     BIGINT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (circle_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_satsang_members_user ON satsang_members (user_id);

CREATE TABLE IF NOT EXISTS satsang_posts (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  circle_id   BIGINT NOT NULL REFERENCES satsang_circles(id) ON DELETE CASCADE,
  user_id     BIGINT NOT NULL,
  text        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_satsang_posts_circle ON satsang_posts (circle_id, created_at DESC);

CREATE TABLE IF NOT EXISTS satsang_replies (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  post_id     TEXT NOT NULL REFERENCES satsang_posts(id) ON DELETE CASCADE,
  circle_id   BIGINT NOT NULL,
  user_id     BIGINT NOT NULL,
  text        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_satsang_replies_post ON satsang_replies (post_id, created_at);

CREATE TABLE IF NOT EXISTS satsang_chat (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  circle_id   BIGINT NOT NULL REFERENCES satsang_circles(id) ON DELETE CASCADE,
  user_id     BIGINT NOT NULL,
  text        TEXT NOT NULL,
  client_id   TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_satsang_chat_circle ON satsang_chat (circle_id, created_at DESC);

CREATE TABLE IF NOT EXISTS satsang_reports (
  id                TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  target_type       TEXT NOT NULL CHECK (target_type IN ('post', 'reply', 'message')),
  target_id         TEXT NOT NULL,
  circle_id         BIGINT,
  reporter_id       BIGINT NOT NULL,
  reported_user_id  BIGINT,
  reason            TEXT NOT NULL DEFAULT '',
  status            TEXT NOT NULL DEFAULT 'open',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (reporter_id, target_type, target_id)
);
