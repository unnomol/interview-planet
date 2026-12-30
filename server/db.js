import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import process from 'node:process'

export function openDatabase(
  filename = process.env.PLANET_DB || resolve('server/data/planet.sqlite'),
) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true })
  const db = new DatabaseSync(filename)
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL,
      username_key TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      avatar INTEGER NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    ) STRICT;

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
  `)
  // 保留旧账号的默认头像编号，上传照片后优先使用图片地址。
  if (
    !db
      .prepare('PRAGMA table_info(users)')
      .all()
      .some((column) => column.name === 'avatar_url')
  ) {
    db.exec('ALTER TABLE users ADD COLUMN avatar_url TEXT')
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY,
      author_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT,
      company TEXT,
      job TEXT,
      type TEXT,
      summary TEXT,
      cover_url TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      CHECK (
        (id BETWEEN 1 AND 10 AND author_id IS NULL) OR
        (id > 10 AND author_id IS NOT NULL AND title IS NOT NULL AND company IS NOT NULL
          AND job IS NOT NULL AND type IS NOT NULL AND summary IS NOT NULL AND cover_url IS NOT NULL)
      )
    ) STRICT;

    -- 示例正文和授权照片随前端分发。固定编号让互动表可对所有帖子使用同一个外键。
    INSERT INTO posts (id) VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10)
      ON CONFLICT(id) DO NOTHING;

    -- 删除记录只保留编号和待清理的封面路径，与帖子删除在同一事务里提交。
    CREATE TABLE IF NOT EXISTS deleted_posts (
      id INTEGER PRIMARY KEY,
      pending_cover TEXT
    ) STRICT;
    CREATE TRIGGER IF NOT EXISTS track_deleted_post AFTER DELETE ON posts
    WHEN OLD.author_id IS NOT NULL
    BEGIN
      INSERT INTO deleted_posts (id, pending_cover) VALUES (OLD.id, OLD.cover_url);
    END;
    CREATE INDEX IF NOT EXISTS posts_cover ON posts(cover_url);

    CREATE TABLE IF NOT EXISTS reactions (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK (kind IN ('likes', 'favorites')),
      UNIQUE(user_id, post_id, kind)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS reactions_post ON reactions(post_id, kind);
    CREATE INDEX IF NOT EXISTS reactions_user ON reactions(user_id, id DESC);

    -- 收录文章保留独立编号，不占用用户发帖的主键，也不改动已有互动记录。
    CREATE TABLE IF NOT EXISTS library_reactions (
      id INTEGER PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      post_id TEXT NOT NULL CHECK (post_id GLOB 'library-[0-9]*'),
      kind TEXT NOT NULL CHECK (kind IN ('likes', 'favorites')),
      UNIQUE(user_id, post_id, kind)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS library_reactions_post ON library_reactions(post_id, kind);
    CREATE INDEX IF NOT EXISTS library_reactions_user ON library_reactions(user_id, id DESC);
  `)
  return db
}
