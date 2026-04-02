import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type EventHandler = (data: unknown) => void;

const SOCKET_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:3000'
  : window.location.origin;

let socket: Socket | null = null;

function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
    });
  }
  return socket;
}

export function useWebSocket() {
  const [connected, setConnected] = useState(false);
  const handlersRef = useRef<Map<string, Set<EventHandler>>>(new Map());

  useEffect(() => {
    const s = getSocket();

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    return () => {
      // Don't disconnect — shared socket
    };
  }, []);

  const on = useCallback((event: string, handler: EventHandler) => {
    const s = getSocket();
    if (!handlersRef.current.has(event)) {
      handlersRef.current.set(event, new Set());
    }
    handlersRef.current.get(event)!.add(handler);
    s.on(event, handler);

    return () => {
      s.off(event, handler);
      handlersRef.current.get(event)?.delete(handler);
    };
  }, []);

  return { connected, on, socket: getSocket() };
}
