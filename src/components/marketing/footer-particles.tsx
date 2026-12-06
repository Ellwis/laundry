'use client';

import { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 91;
const PARTICLE_SPEED = 0.35;
const PARTICLE_SIZE = 3;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

function drawBubble(context: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = 'rgba(80, 160, 255, 0.13)';
  context.fill();
  context.lineWidth = 0.8;
  context.strokeStyle = 'rgba(135, 195, 255, 0.72)';
  context.stroke();

  context.beginPath();
  context.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.2, 0, Math.PI * 2);
  context.fillStyle = 'rgba(225, 242, 255, 0.8)';
  context.fill();
}

export function FooterParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const particles: Particle[] = [];
    let animationFrame = 0;
    let width = 0;
    let height = 0;

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      particles.length = 0;
      for (let index = 0; index < PARTICLE_COUNT; index += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * PARTICLE_SPEED * 2,
          vy: (Math.random() - 0.5) * PARTICLE_SPEED * 2,
          size: Math.random() * PARTICLE_SIZE + 1,
        });
      }

      if (reducedMotion) drawParticles(false);
    };

    const drawParticles = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      context.shadowColor = '#60a5fa';
      context.shadowBlur = 10;

      particles.forEach((particle) => {
        if (animate) {
          particle.x += particle.vx;
          particle.y += particle.vy;

          if (particle.x < 0 || particle.x > width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > height) particle.vy *= -1;
          particle.x = Math.max(0, Math.min(width, particle.x));
          particle.y = Math.max(0, Math.min(height, particle.y));
        }

        drawBubble(context, particle.x, particle.y, particle.size);
      });

      context.shadowBlur = 0;
      if (animate) animationFrame = window.requestAnimationFrame(() => drawParticles(true));
    };

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);
    resizeCanvas();
    if (!reducedMotion) animationFrame = window.requestAnimationFrame(() => drawParticles(true));

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <canvas ref={canvasRef} className="footer-particles-canvas" aria-hidden="true" />;
}
