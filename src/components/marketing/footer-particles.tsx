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

function drawStar(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const spikes = 5;
  const step = Math.PI / spikes;
  let rotation = (Math.PI / 2) * 3;

  context.beginPath();
  context.moveTo(x, y - size);

  for (let index = 0; index < spikes; index += 1) {
    context.lineTo(x + Math.cos(rotation) * size, y + Math.sin(rotation) * size);
    rotation += step;
    context.lineTo(x + Math.cos(rotation) * size * 0.4, y + Math.sin(rotation) * size * 0.4);
    rotation += step;
  }

  context.closePath();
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
      context.fillStyle = '#65c9a8';
      context.shadowColor = '#65c9a8';
      context.shadowBlur = 9;

      particles.forEach((particle) => {
        if (animate) {
          particle.x += particle.vx;
          particle.y += particle.vy;

          if (particle.x < 0 || particle.x > width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > height) particle.vy *= -1;
          particle.x = Math.max(0, Math.min(width, particle.x));
          particle.y = Math.max(0, Math.min(height, particle.y));
        }

        drawStar(context, particle.x, particle.y, particle.size);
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
