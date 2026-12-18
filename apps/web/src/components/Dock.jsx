import { useEffect, useRef, useState } from 'react';
import { hasFinePointer } from '../lib/useGlassEffects.js';

const SECTIONS = [
  {
    id: 'home',
    label: 'Home',
    icon: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  },
  {
    id: 'about',
    label: 'About & results',
    icon: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </>
    ),
  },
  {
    id: 'work',
    label: 'Work',
    icon: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
      </>
    ),
  },
  {
    id: 'lab',
    label: 'System design',
    icon: (
      <>
        <circle cx="5" cy="6" r="2.5" />
        <circle cx="19" cy="6" r="2.5" />
        <circle cx="12" cy="18" r="2.5" />
        <path d="M7.5 6h9M6.3 8.2l4.4 7.6M17.7 8.2l-4.4 7.6" />
      </>
    ),
  },
  {
    id: 'experience',
    label: 'Experience',
    icon: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      </>
    ),
  },
  {
    id: 'skills',
    label: 'Skills',
    icon: (
      <>
        <path d="M12 3l9 5-9 5-9-5z" />
        <path d="M3 13l9 5 9-5" />
      </>
    ),
  },
  {
    id: 'recognition',
    label: 'Recognition',
    icon: (
      <>
        <circle cx="12" cy="9" r="5" />
        <path d="M8.5 13.5 7 21l5-3 5 3-1.5-7.5" />
      </>
    ),
  },
  {
    id: 'contact',
    label: 'Contact',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
  },
];

// macOS-style dock: section links with labels, magnification near the cursor, the current
// section highlighted and a scroll-progress line along the top edge.
export default function Dock({ reduce }) {
  const [active, setActive] = useState(0);
  const dockRef = useRef(null);
  const progRef = useRef(null);
  const linkRefs = useRef([]);

  useEffect(() => {
    let queued = false;
    const update = () => {
      queued = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progRef.current?.style.setProperty('--p', Math.min(1, window.scrollY / Math.max(1, max)));
      let idx = 0;
      SECTIONS.forEach(({ id }, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) idx = i;
      });
      if (window.scrollY >= max - 4) idx = SECTIONS.length - 1;
      setActive(idx);
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const dock = dockRef.current;
    if (!dock || reduce || !hasFinePointer()) return undefined;
    const links = linkRefs.current.filter(Boolean);
    const onMove = (e) =>
      links.forEach((a) => {
        const r = a.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const k = 1 + 0.4 * Math.max(0, 1 - d / 120);
        a.style.transform = `translateY(${-(k - 1) * 22}px) scale(${k})`;
      });
    const onLeave = () =>
      links.forEach((a) => {
        a.style.transform = '';
      });
    dock.addEventListener('pointermove', onMove);
    dock.addEventListener('pointerleave', onLeave);
    return () => {
      dock.removeEventListener('pointermove', onMove);
      dock.removeEventListener('pointerleave', onLeave);
      onLeave();
    };
  }, [reduce]);

  return (
    <nav ref={dockRef} className="dock glass" aria-label="Sections">
      <div className="prog">
        <i ref={progRef} />
      </div>
      {SECTIONS.map((s, i) => (
        <a
          key={s.id}
          ref={(el) => {
            linkRefs.current[i] = el;
          }}
          href={`#${s.id}`}
          aria-label={s.label}
          aria-current={i === active ? 'true' : undefined}
          className={i === active ? 'on' : undefined}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {s.icon}
          </svg>
          <span aria-hidden="true">{s.label}</span>
        </a>
      ))}
    </nav>
  );
}
