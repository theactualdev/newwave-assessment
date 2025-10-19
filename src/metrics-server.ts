import * as http from 'http';
import { register } from './metrics';

const PORT = process.env.METRICS_PORT || 9090;

export function startMetricsServer(): http.Server {
  const server = http.createServer(async (req, res) => {
    if (req.url === '/metrics') {
      res.setHeader('Content-Type', register.contentType);
      try {
        const metrics = await register.metrics();
        res.end(metrics);
      } catch (error) {
        res.statusCode = 500;
        res.end(`Error collecting metrics: ${error}`);
      }
    } else if (req.url === '/health' || req.url === '/') {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ status: 'healthy', service: 'temporal-worker' }));
    } else {
      res.statusCode = 404;
      res.end('Not Found');
    }
  });

  server.listen(PORT, () => {
    console.log(`📊 Metrics server listening on http://localhost:${PORT}/metrics`);
    console.log(`❤️  Health check available at http://localhost:${PORT}/health`);
  });

  return server;
}
