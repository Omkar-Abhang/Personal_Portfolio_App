import { useEffect, useRef } from 'react';
import { hasFinePointer } from '../lib/useGlassEffects.js';

// Soft light that trails the cursor. The rAF loop only runs while the glow is catching up.
export default function CursorGlow({ reduce }) {
  const ref = useRef(null);

  useEffect(() => {
    const glow = ref.current;
    if (!glow || reduce || !hasFinePointer()) return undefined;
    let gx = window.innerWidth / 2;
    let gy = window.innerHeight / 3;
    let tx = gx;
    let ty = gy;
    let raf = 0;

    const follow = () => {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = `translate3d(${gx}px,${gy}px,0)`;
      raf = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      glow.classList.add('on');
      if (!raf) raf = requestAnimationFrame(follow);
    };
    const onLeave = () => glow.classList.remove('on');

    glow.style.transform = `translate3d(${gx}px,${gy}px,0)`;
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      glow.classList.remove('on');
    };
  }, [reduce]);

  return <div ref={ref} className="glow" aria-hidden="true" />;
}
