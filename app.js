// app.js
const express = require('express');
const app = express();

const usersRepo = require('./src/usersRepo');

app.use(express.json());

// Endpoint mínimo para “estar vivos”
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// GET /api/users/:id  -> 200 si existe, 404 si no, 400 si id inválido
app.get('/api/users/:id', (req, res) => {
  const rawId = req.params.id;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'id inválido' });
  }

  const user = usersRepo.getById(id);
  if (!user) {
    return res.status(404).json({ error: 'usuario no encontrado' });
  }

  res.status(200).json({ user });
});

module.exports = app;
