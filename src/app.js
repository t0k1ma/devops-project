const express = require('express');
const client = require('prom-client');

const app = express();

// Отдельный реестр метрик, чтобы не конфликтовать с глобальным
const register = new client.Registry();

// Стандартные метрики Node.js: память, CPU, event loop, GC и т.д.
client.collectDefaultMetrics({ register });

// Счётчик всех HTTP-запросов
const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

// Middleware: после отправки ответа увеличиваем счётчик
app.use((req, res, next) => {
  res.on('finish', () => {
    httpRequestsTotal.inc({
      method: req.method,
      route: req.route ? req.route.path : 'unmatched',
      status_code: res.statusCode,
    });
  });
  next();
});

app.get('/', (req, res) => {
  res.send('DevOps Final Project');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

module.exports = app;
