CREATE TABLE IF NOT EXISTS personajes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  kanji TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('aliado','villano','especial')),
  rol TEXT NOT NULL,
  historia TEXT NOT NULL
);
