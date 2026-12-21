import { createContext, useContext, useEffect, useRef } from 'react';

// One requestAnimationFrame loop for the whole lab. It runs only while the lab is on screen
// and the page is visible, and it only ticks the handlers of the visible tab. Handlers mutate
// the DOM through refs; nothing here sets React state per frame.
export function createLabLoop() {
  const handlers = new Map(); // tab id -> Set<{ tick, wake }>
  let active = null;
  let visible = false;
  let raf = 0;
  let last = 0;

  const frame = (now) => {
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now;
    if (!document.hidden) handlers.get(active)?.forEach((h) => h.tick(now, dt));
    raf = requestAnimationFrame(frame);
  };
  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  return {
    register(tab, handler) {
      if (!handlers.has(tab)) handlers.set(tab, new Set());
      handlers.get(tab).add(handler);
      return () => handlers.get(tab)?.delete(handler);
    },
    // Runs the tab's wake handlers, e.g. so a step player restarts its timer when shown again.
    setActive(tab) {
      active = tab;
      handlers.get(tab)?.forEach((h) => h.wake());
    },
    setVisible(v) {
      visible = v;
      if (!visible) halt();
      else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    stop: halt,
  };
}

export const LabLoopContext = createContext(null);

// Registers per-frame (`tick(now, dt)`) and on-show (`wake()`) callbacks for one tab. The
// latest callbacks are always used, so they can close over current props and state.
export function useLabTick(tab, tick, wake) {
  const loop = useContext(LabLoopContext);
  const latest = useRef({ tick, wake });

  useEffect(() => {
    latest.current = { tick, wake };
  });

  useEffect(() => {
    if (!loop) return undefined;
    return loop.register(tab, {
      tick: (now, dt) => latest.current.tick?.(now, dt),
      wake: () => latest.current.wake?.(),
    });
  }, [loop, tab]);
}
