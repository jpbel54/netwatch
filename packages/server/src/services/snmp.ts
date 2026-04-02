// SNMP service (optional - for compatible routers)
// This is a placeholder for future SNMP polling implementation
// Requires net-snmp package when activated

import { getConfig } from '../config.js';
import type { Server as SocketServer } from 'socket.io';

export function startSnmpService(_io: SocketServer): void {
  const config = getConfig();
  if (!config.demo) {
    console.log('[snmp] Service not configured (optional, for SNMP-compatible routers)');
  }
}

export function stopSnmpService(): void {
  // No-op for now
}
