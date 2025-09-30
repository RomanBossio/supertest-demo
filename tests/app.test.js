// tests/app.test.js
const request = require('supertest');
const app = require('../app');

describe('API - prueba de integración con Supertest', () => {
  test('GET /api/health -> 200 y status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('GET /api/users/1 -> 200 con usuario', async () => {
    const res = await request(app).get('/api/users/1');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      user: expect.objectContaining({
        id: 1,
        name: expect.any(String),
        email: expect.any(String)
      })
    });
  });

  test('GET /api/users/999 -> 404 si no existe', async () => {
    const res = await request(app).get('/api/users/999');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'usuario no encontrado' });
  });

  test('GET /api/users/abc -> 400 si id inválido', async () => {
    const res = await request(app).get('/api/users/abc');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'id inválido' });
  });
});
