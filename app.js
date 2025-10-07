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

// ✅ NUEVA RUTA para pruebas no funcionales con Lighthouse
app.get('/', (req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Demo QA No Funcional</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="description" content="Página mínima para auditar con Lighthouse" />
  <style>
    body { font-family: Arial, sans-serif; margin: 2rem; }
    main { max-width: 600px; margin: auto; }
    a { text-decoration: underline; }
  </style>
</head>
<body>
  <main>
    <h1>Demo Lighthouse</h1>
    <p>Esta es una página mínima para ejecutar auditorías de rendimiento, accesibilidad y buenas prácticas.</p>
    <a href="#contenido">Saltar al contenido</a>
    <section id="contenido" aria-label="Contenido principal">
      <article>
        <h2>Sección accesible</h2>
        <p>Marcado semántico correcto y contraste adecuado.</p>
      </article>
    </section>
  </main>
</body>
</html>`);
});

module.exports = app;
