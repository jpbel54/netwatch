import { useEffect, useRef, useState } from 'react';
import { type Device } from '../../lib/api';
import { DEVICE_ICONS, COLORS } from '../../lib/constants';

interface NetworkMapProps {
  devices: Device[];
  onDeviceClick?: (device: Device) => void;
}

interface Node {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  device: Device;
}

export default function NetworkMap({ devices, onDeviceClick }: NetworkMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodesRef = useRef<Node[]>([]);
  const dragRef = useRef<{ node: Node; offsetX: number; offsetY: number } | null>(null);
  const animFrameRef = useRef<number>(0);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (parent) {
      const rect = parent.getBoundingClientRect();
      setDimensions({ width: rect.width, height: Math.max(400, rect.height) });
    }

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: Math.max(400, entry.contentRect.height),
        });
      }
    });

    if (parent) resizeObserver.observe(parent);
    return () => resizeObserver.disconnect();
  }, []);

  // Initialize nodes
  useEffect(() => {
    const cx = dimensions.width / 2;
    const cy = dimensions.height / 2;

    nodesRef.current = devices.map((device, i) => {
      const existing = nodesRef.current.find(n => n.id === device.id);
      if (existing) {
        existing.device = device;
        return existing;
      }

      const isRouter = device.device_type === 'router';
      const angle = (i / devices.length) * Math.PI * 2;
      const radius = isRouter ? 0 : 120 + Math.random() * 80;

      return {
        id: device.id,
        x: isRouter ? cx : cx + Math.cos(angle) * radius,
        y: isRouter ? cy : cy + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
        device,
      };
    });
  }, [devices, dimensions]);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    ctx.scale(dpr, dpr);

    const router = nodesRef.current.find(n => n.device.device_type === 'router');

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      const nodes = nodesRef.current;

      // Draw connections to router
      if (router) {
        for (const node of nodes) {
          if (node === router) continue;

          const isOnline = !!node.device.is_online;
          ctx.beginPath();
          ctx.moveTo(router.x, router.y);
          ctx.lineTo(node.x, node.y);
          ctx.strokeStyle = isOnline
            ? 'rgba(0, 229, 160, 0.15)'
            : 'rgba(255, 255, 255, 0.04)';
          ctx.lineWidth = isOnline ? 1.5 : 0.5;
          ctx.stroke();
        }
      }

      // Draw nodes
      for (const node of nodes) {
        const isOnline = !!node.device.is_online;
        const isRouter = node.device.device_type === 'router';
        const radius = isRouter ? 28 : 20;

        // Glow
        if (isOnline) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 4, 0, Math.PI * 2);
          const gradient = ctx.createRadialGradient(node.x, node.y, radius, node.x, node.y, radius + 8);
          gradient.addColorStop(0, isRouter ? 'rgba(0, 229, 160, 0.15)' : 'rgba(0, 229, 160, 0.08)');
          gradient.addColorStop(1, 'transparent');
          ctx.fillStyle = gradient;
          ctx.fill();
        }

        // Circle bg
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = '#0a1628';
        ctx.fill();
        ctx.strokeStyle = isOnline ? 'rgba(0, 229, 160, 0.3)' : 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Icon
        const icon = DEVICE_ICONS[node.device.device_type] || '❓';
        ctx.font = `${isRouter ? 20 : 16}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, node.x, node.y);

        // Label
        const name = node.device.device_name || node.device.hostname || node.device.ip;
        ctx.font = '500 10px "DM Sans", sans-serif';
        ctx.fillStyle = isOnline ? COLORS.text : COLORS.textMuted;
        ctx.textAlign = 'center';
        ctx.fillText(name.substring(0, 16), node.x, node.y + radius + 14);
      }

      // Simple force simulation
      for (const a of nodes) {
        for (const b of nodes) {
          if (a === b) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const minDist = 80;
          if (dist < minDist) {
            const force = (minDist - dist) / dist * 0.3;
            a.vx -= dx * force;
            a.vy -= dy * force;
          }
        }

        // Attract to center
        const cx = dimensions.width / 2;
        const cy = dimensions.height / 2;
        a.vx += (cx - a.x) * 0.001;
        a.vy += (cy - a.y) * 0.001;

        // Damping
        a.vx *= 0.9;
        a.vy *= 0.9;

        if (!dragRef.current || dragRef.current.node !== a) {
          a.x += a.vx;
          a.y += a.vy;
          a.x = Math.max(30, Math.min(dimensions.width - 30, a.x));
          a.y = Math.max(30, Math.min(dimensions.height - 30, a.y));
        }
      }

      animFrameRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [dimensions]);

  // Mouse interactions
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getNode = (e: MouseEvent): Node | null => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      return nodesRef.current.find(n => {
        const dx = n.x - x;
        const dy = n.y - y;
        return Math.sqrt(dx * dx + dy * dy) < 24;
      }) || null;
    };

    const onMouseDown = (e: MouseEvent) => {
      const node = getNode(e);
      if (node) {
        const rect = canvas.getBoundingClientRect();
        dragRef.current = {
          node,
          offsetX: e.clientX - rect.left - node.x,
          offsetY: e.clientY - rect.top - node.y,
        };
        canvas.style.cursor = 'grabbing';
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (dragRef.current) {
        const rect = canvas.getBoundingClientRect();
        dragRef.current.node.x = e.clientX - rect.left - dragRef.current.offsetX;
        dragRef.current.node.y = e.clientY - rect.top - dragRef.current.offsetY;
      } else {
        canvas.style.cursor = getNode(e) ? 'pointer' : 'default';
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (dragRef.current) {
        dragRef.current = null;
        canvas.style.cursor = 'default';
      }
    };

    const onClick = (e: MouseEvent) => {
      const node = getNode(e);
      if (node && onDeviceClick) {
        onDeviceClick(node.device);
      }
    };

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('dblclick', onClick);

    return () => {
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('dblclick', onClick);
    };
  }, [onDeviceClick]);

  return (
    <div className="card overflow-hidden">
      <canvas
        ref={canvasRef}
        style={{ width: dimensions.width, height: dimensions.height }}
        className="block"
      />
    </div>
  );
}
