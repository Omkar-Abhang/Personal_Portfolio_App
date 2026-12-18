import { useEffect } from 'react';

// Mouse/trackpad only: spotlight, tilt, magnetic buttons and dock magnification are hover effects.
export const FINE_POINTER = '(hover: hover) and (pointer: fine)';

export const hasFinePointer = () => window.matchMedia(FINE_POINTER).matches;

// Page-wide effects that act on class names rather than one component:
// - .rv elements fade in on scroll, staggered by their position among .rv siblings;
// - .spot cards follow the cursor with a light, and .pj cards tilt;
// - .btn elements are pulled slightly towards the cursor.
// Mutations are direct DOM writes, so they never re-render React.
export function useGlassEffects(reduce) {
  useEffect(() => {
    const els = [...document.querySelectorAll('.rv:not(.in)')];
    if (reduce) {
      els.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const sibs = [...e.target.parentElement.children].filter((c) => c.classList.contains('rv'));
          e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 5) * 90}ms`;
          e.target.classList.add('in');
          io.unobserve(e.target);
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [reduce]);

  useEffect(() => {
    if (!hasFinePointer()) return undefined;
    let tilted = null;
    let pulled = null;
    const release = () => {
      if (tilted) tilted.style.transform = '';
      if (pulled) pulled.style.transform = '';
      tilted = null;
      pulled = null;
    };

    const onMove = (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const card = target?.closest('.spot') ?? null;
      const pj = card?.classList.contains('pj') ? card : null;
      const btn = reduce ? null : (target?.closest('.btn') ?? null);
      if (tilted && tilted !== pj) {
        tilted.style.transform = '';
        tilted = null;
      }
      if (pulled && pulled !== btn) {
        pulled.style.transform = '';
        pulled = null;
      }

      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
        if (!reduce && pj) {
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          pj.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
          tilted = pj;
        }
      }
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
        pulled = btn;
      }
    };

    const root = document.documentElement;
    window.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', release);
    return () => {
      window.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', release);
      release();
    };
  }, [reduce]);
}
