/**
 * Safe, robust confetti particle launcher for victory/celebration screens.
 * Works seamlessly in all iframe/sandboxed environments without DOM errors.
 */

export function triggerConfetti(options?: { particleCount?: number; spread?: number }) {
  try {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '99999';
    document.body.appendChild(canvas);

    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      document.body.removeChild(canvas);
      return;
    }

    const count = options?.particleCount || 100;
    const colors = ['#38bdf8', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6'];

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      size: number;
      tilt: number;
      tiltSpeed: number;
      alpha: number;
    }

    const particles: Particle[] = [];
    const originX = width / 2;
    const originY = height * 0.55;

    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI) + Math.PI; // upwards
      const speed = Math.random() * 14 + 6;
      particles.push({
        x: originX + (Math.random() - 0.5) * 50,
        y: originY,
        vx: Math.cos(angle) * speed * (Math.random() + 0.4),
        vy: Math.sin(angle) * speed * (Math.random() + 0.4),
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 6,
        tilt: Math.random() * 10,
        tiltSpeed: Math.random() * 0.1 + 0.05,
        alpha: 1,
      });
    }

    let animationFrameId: number;
    let frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35; // gravity
        p.vx *= 0.98; // air resistance
        p.tilt += p.tiltSpeed;

        if (frame > 40) {
          p.alpha -= 0.015;
        }

        if (p.alpha > 0 && p.y < height + 50) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          const tiltX = Math.sin(p.tilt) * (p.size / 2);
          ctx.fillRect(p.x + tiltX, p.y, p.size, p.size * 0.6);
          ctx.restore();
        }
      }

      if (alive && frame < 180) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(animationFrameId);
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      }
    };

    animationFrameId = requestAnimationFrame(render);
  } catch (err) {
    console.warn('Confetti effect skipped:', err);
  }
}
