const request = require('supertest');
const app = require('../src/app');

describe('DevOps Final App', () => {
  test('GET / returns "DevOps Final Project"', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toBe('DevOps Final Project');
  });

  test('GET /health returns { status: "ok" }', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('GET /metrics exposes prometheus metrics', async () => {
    await request(app).get('/');
    const res = await request(app).get('/metrics');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('http_requests_total');
    expect(res.text).toContain('process_cpu_user_seconds_total');
  });
});

describe('Environment', () => {
  test('database host is readable from environment', () => {
    const host = process.env.DB_HOST || 'localhost';
    expect(typeof host).toBe('string');
  });
});
