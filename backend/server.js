require('dotenv').config();
const express = require('express'), Database = require('better-sqlite3');
const fs = require('fs'), path = require('path');

const root = path.join(__dirname, '..');
const PORT = process.env.PORT || 3000, TOKEN = process.env.ADMIN_TOKEN || '';
const dbFile = process.env.DB_FILE || path.join(root, 'database', 'wiki.db');
const esNueva = !fs.existsSync(dbFile);
const db = new Database(dbFile);
db.exec(fs.readFileSync(path.join(root, 'database', 'schema.sql'), 'utf8'));
if (esNueva) db.exec(fs.readFileSync(path.join(root, 'database', 'seed.sql'), 'utf8'));

const TIPOS = ['aliado', 'villano', 'especial'];
const esc = s => String(s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
const valido = b => ['nombre', 'kanji', 'rol', 'historia'].every(k => typeof b[k] === 'string' && b[k].trim() && b[k].length <= 500) && TIPOS.includes(b.tipo);
const admin = (req, res, next) => (TOKEN && req.get('x-admin-token') === TOKEN) ? next() : res.status(401).json({ error: 'Token inválido' });

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
  res.set({ 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type,x-admin-token', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE' });
  req.method === 'OPTIONS' ? res.sendStatus(204) : next();
});

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.get('/api/personajes', (req, res) => {
  const tipo = req.query.tipo || '', texto = `%${req.query.q || ''}%`;
  res.json(db.prepare(`SELECT * FROM personajes WHERE (? = '' OR tipo = ?) AND nombre LIKE ? ORDER BY id`).all(tipo, tipo, texto));
});
app.get('/api/personajes/:id', (req, res) => {
  const p = db.prepare('SELECT * FROM personajes WHERE id = ?').get(req.params.id);
  p ? res.json(p) : res.status(404).json({ error: 'No encontrado' });
});
app.post('/api/personajes', admin, (req, res) => {
  if (!valido(req.body)) return res.status(400).json({ error: 'Datos inválidos' });
  try {
    const b = req.body;
    const r = db.prepare('INSERT INTO personajes (nombre, kanji, tipo, rol, historia) VALUES (?, ?, ?, ?, ?)').run(b.nombre.trim(), b.kanji.trim(), b.tipo, b.rol.trim(), b.historia.trim());
    res.status(201).json({ id: r.lastInsertRowid });
  } catch (e) { res.status(409).json({ error: 'Ya existe un personaje con ese nombre' }); }
});
app.put('/api/personajes/:id', admin, (req, res) => {
  if (!valido(req.body)) return res.status(400).json({ error: 'Datos inválidos' });
  const b = req.body;
  const r = db.prepare('UPDATE personajes SET nombre=?, kanji=?, tipo=?, rol=?, historia=? WHERE id=?').run(b.nombre.trim(), b.kanji.trim(), b.tipo, b.rol.trim(), b.historia.trim(), req.params.id);
  r.changes ? res.json({ ok: true }) : res.status(404).json({ error: 'No encontrado' });
});
app.delete('/api/personajes/:id', admin, (req, res) => {
  const r = db.prepare('DELETE FROM personajes WHERE id = ?').run(req.params.id);
  r.changes ? res.json({ ok: true }) : res.status(404).json({ error: 'No encontrado' });
});
app.get('/api/catalogo.xml', (req, res) => {
  const filas = db.prepare('SELECT * FROM personajes ORDER BY id').all();
  const items = filas.map(p => ` <personaje id="p${p.id}" tipo="${p.tipo}"><nombre>${esc(p.nombre)}</nombre><kanji>${esc(p.kanji)}</kanji><rol>${esc(p.rol)}</rol><historia>${esc(p.historia)}</historia></personaje>`).join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE catalogo SYSTEM "/data/catalogo.dtd">\n<catalogo version="1.0" titulo="Wiki de Jujutsu Kaisen">\n${items}\n</catalogo>\n`);
});

// Solo se publican las carpetas del frontend (nunca backend/ ni database/)
['pages', 'css', 'js', 'assets', 'data'].forEach(d => app.use('/' + d, express.static(path.join(root, d))));
app.get('/', (req, res) => res.sendFile(path.join(root, 'index.html')));

app.listen(PORT, () => console.log(`Wiki en http://localhost:${PORT}`));
