import { useRef, useEffect } from 'react';

interface Point {
  x: number;
  y: number;
  z: number;
  color?: string;
}

interface PointCloud3DProps {
  points: Point[];
  width?: number;
  height?: number;
}

export default function PointCloud3D({ points, width = 800, height = 600 }: PointCloud3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const mouseRef = useRef({ x: 0, y: 0, down: false });
  const rotationRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || points.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = width / 2;
    const centerY = height / 2;
    const scale = Math.min(width, height) / 4;

    const handleMouseDown = (e: MouseEvent) => {
      mouseRef.current.down = true;
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!mouseRef.current.down) return;

      const deltaX = e.clientX - mouseRef.current.x;
      const deltaY = e.clientY - mouseRef.current.y;

      rotationRef.current.y += deltaX * 0.01;
      rotationRef.current.x += deltaY * 0.01;

      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    const handleMouseUp = () => {
      mouseRef.current.down = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel);

    const rotateX = (point: Point, angle: number): Point => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x,
        y: point.y * cos - point.z * sin,
        z: point.y * sin + point.z * cos,
        color: point.color,
      };
    };

    const rotateY = (point: Point, angle: number): Point => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return {
        x: point.x * cos + point.z * sin,
        y: point.y,
        z: -point.x * sin + point.z * cos,
        color: point.color,
      };
    };

    const project = (point: Point): { x: number; y: number; z: number } => {
      const distance = 5;
      const factor = distance / (distance + point.z);
      return {
        x: point.x * factor * scale + centerX,
        y: point.y * factor * scale + centerY,
        z: point.z,
      };
    };

    const render = () => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);

      const rotated = points
        .map(p => rotateY(p, rotationRef.current.y))
        .map(p => rotateX(p, rotationRef.current.x));

      const projected = rotated
        .map(p => ({ ...project(p), color: p.color || '#3b82f6' }))
        .sort((a, b) => b.z - a.z);

      projected.forEach((p, i) => {
        const size = 3 + (1 / (1 + Math.abs(p.z))) * 3;
        const opacity = 0.3 + (1 / (1 + Math.abs(p.z))) * 0.7;

        ctx.fillStyle = p.color + Math.floor(opacity * 255).toString(16).padStart(2, '0');
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fill();
      });

      rotationRef.current.y += 0.002;

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, [points, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded-lg shadow-lg cursor-move"
      style={{ touchAction: 'none' }}
    />
  );
}
