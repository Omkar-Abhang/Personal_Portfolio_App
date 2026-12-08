import { useEffect, useState } from 'react';
import { profile } from '../content/profile.js';
import { MenuIcon } from './Icons.jsx';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Lab' },
  { id: 'contact', label: 'Contact' },
];
// Every section is observed (not just linked ones) so the highlight clears on Skills/Education.
const IDS = ['about', 'experience', 'projects', 'lab', 'skills', 'education', 'contact'];

function useActiveSection() {
  const [active, setActive] = useState(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      // A thin band just below the navbar decides which section is current.
      { rootMargin: '-30% 0px -65% 0px' },
    );
    IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-paper transition-colors duration-300 ${
        solid ? 'border-b border-line-dark bg-ink' : 'border-b border-transparent'
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <a href="#top" className="-ml-2 rounded-md px-2 py-2.5 font-mono text-sm" onClick={() => setOpen(false)}>
          <span className="text-cyan">~/</span>omkar-abhang
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => {
            const current = active === l.id;
            return (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  aria-current={current ? 'location' : undefined}
                  className={`relative rounded-md px-3 py-2 text-sm transition-colors hover:text-paper ${
                    current ? 'text-paper' : 'text-slate-dark'
                  }`}
                >
                  {l.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-cyan transition-transform duration-300 ${
                      current ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </li>
            );
          })}
          <li className="ml-3">
            <a
              href={profile.resume.primary.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-blue-ink px-4 py-2 text-sm font-medium text-white transition hover:bg-blue"
            >
              Résumé
            </a>
          </li>
        </ul>

        <button
          type="button"
          className="-mr-2 rounded-md p-2 text-slate-dark hover:text-paper md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <MenuIcon open={open} />
        </button>
      </nav>

      {open && (
        <ul id="mobile-menu" className="mx-auto grid max-w-7xl gap-1 border-t border-line-dark px-4 py-4 md:hidden">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                className={`block rounded-md px-3 py-2.5 ${active === l.id ? 'bg-ink-2 text-paper' : 'text-slate-dark'}`}
              >
                {l.label}
              </a>
            </li>
          ))}
          <li className="mt-2">
            <a href={profile.resume.primary.href} target="_blank" rel="noreferrer" className="block rounded-lg bg-blue-ink px-3 py-2.5 text-center font-medium text-white">
              Open résumé
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}
