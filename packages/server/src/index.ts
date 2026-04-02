import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';
import path from 'node:path';

import { getConfig } from './config.js';
import { runMigrations } from './db/migrations.js';
import { closeDb } from './db/schema.js';

// Services
import { startDiscoveryService, stopDiscoveryService } from './services/discovery.js';
import { startPingService, stopPingService } from './services/ping.js';
import { startBandwidthService, stopBandwidthService } from './services/bandwidth.js';
import { startDnsService, stopDnsService } from './services/dns.js';
import { startSpeedtestService, stopSpeedtestService } from './services/speedtest.js';
import { startSecurityService, stopSecurityService } from './services/security.js';
import { setAlertIo } from './services/alerts.js';
import { startSnmpService, stopSnmpService } from './services/snmp.js';

// Routes
import devicesRouter from './routes/devices.js';
import metricsRouter from './routes/metrics.js';
import alertsRouter from './routes/alerts.js';
import dnsRouter from './routes/dns.js';
import speedtestRouter, { setSpeedtestRouteIo } from './routes/speedtest.js';
import configRouter from './routes/config.js';

const config = getConfig();

console.log(`
╔══════════════════════════════════════╗
║           N E T W A T C H            ║
║     Network Monitoring Dashboard     ║
╚══════════════════════════════════════╝
`);

if (config.demo) {
  console.log('🎮 Running in DEMO mode (simulated data)\n');
}

// Initialize database
runMigrations();

// Express app
const app = express();
const httpServer = createServer(app);

// WebSocket
const io = new SocketServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/devices', devicesRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/dns', dnsRouter);
app.use('/api/speedtest', speedtestRouter);
app.use('/api/config', configRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    demo: config.demo,
    timestamp: new Date().toISOString(),
  });
});

// Serve static frontend in production
const clientDist = path.resolve(import.meta.dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

// WebSocket connections
io.on('connection', (socket) => {
  console.log(`[ws] Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[ws] Client disconnected: ${socket.id}`);
  });
});

// Set IO references
setAlertIo(io);
setSpeedtestRouteIo(io);

// Start services
startDiscoveryService(io);
startPingService(io);
startBandwidthService(io);
startDnsService(io);
startSpeedtestService(io);
startSecurityService(io);
startSnmpService(io);

// Start server
httpServer.listen(config.server.port, config.server.host, () => {
  console.log(`\n[server] Listening on http://${config.server.host}:${config.server.port}`);
  console.log(`[server] API: http://localhost:${config.server.port}/api`);
});

// Graceful shutdown
const shutdown = () => {
  console.log('\n[server] Shutting down...');
  stopDiscoveryService();
  stopPingService();
  stopBandwidthService();
  stopDnsService();
  stopSpeedtestService();
  stopSecurityService();
  stopSnmpService();
  closeDb();
  httpServer.close(() => {
    console.log('[server] Goodbye!');
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
