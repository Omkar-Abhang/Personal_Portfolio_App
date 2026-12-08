import { lazy, Suspense, useRef, useState } from 'react';
import { profile } from '../content/profile.js';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import NetworkFallback from '../three/NetworkFallback.jsx';
import { AwardIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons.jsx';
import ResumeActions from './ResumeActions.jsx';

// three.js + R3F live in their own chunk and only load when 3D will actually run.
const NetworkScene = lazy(() => import('../three/NetworkScene.jsx'));

function canRender3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.innerWidth < 768) return false; // phones/small tablets get the static network
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('webgl2') || canvas.getContext('webgl');
    ctx?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(ctx);
  } catch {
    return false;
  }
}

export default function HeroSection() {
  const root = useRef(null);
  const scrollProgress = useRef(0); // read every frame by the 3D scene
  const [use3D] = useState(canRender3D);
  const { links, headlineLines, highlight } = profile;

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollProgress.current = self.progress;
        },
      });

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from('[data-hero-line]', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12 });
        gsap.from('[data-hero-fade]', { opacity: 0, y: 18, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.35 });
        // Scrollytelling: the copy drifts up and dims while the network pulls back.
        gsap.to('[data-hero-content]', {
          yPercent: -14,
          opacity: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ink text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-20 opacity-40 md:left-[38%] md:opacity-100">
        {use3D ? (
          <Suspense fallback={<NetworkFallback />}>
            <NetworkScene progress={scrollProgress} />
          </Suspense>
        ) : (
          <NetworkFallback />
        )}
      </div>
      {/* Keeps the headline readable over the network. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-ink from-30% via-ink/75 via-50% to-ink/0" />

      <div data-hero-content className="mx-auto flex min-h-svh max-w-7xl flex-col justify-center px-6 pt-28 pb-20">
        {highlight && (
          <a
            data-hero-fade
            href={highlight.href}
            className="mb-8 inline-flex w-fit items-center gap-2 rounded-full border border-line-dark bg-ink-2/80 px-4 py-2 text-sm text-paper/90 transition-colors hover:border-cyan hover:text-paper"
          >
            <AwardIcon width={16} height={16} className="text-cyan" />
            {highlight.text}
          </a>
        )}
        <p data-hero-fade className="max-w-xl text-lg text-paper/85 sm:text-xl">
          {profile.greeting}
        </p>
        <h1
          id="hero-title"
          aria-label={headlineLines.join(' ')}
          className="mt-6 max-w-4xl font-display text-[2.75rem] leading-[1.02] font-semibold tracking-tight sm:text-7xl lg:text-[5.5rem]"
        >
          {headlineLines.map((line, i) => (
            <span key={line} aria-hidden="true" className="block overflow-hidden pb-1">
              <span data-hero-line className="block">
                {line}
                {i < headlineLines.length - 1 && ' '}
              </span>
            </span>
          ))}
        </h1>
        <p data-hero-fade className="mt-7 max-w-xl text-lg leading-relaxed text-slate-dark sm:text-xl">
          {profile.intro}
        </p>

        <div data-hero-fade className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
          <a
            href="#projects"
            className="rounded-lg bg-blue-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue"
          >
            Explore work
          </a>
          <ResumeActions />
        </div>

        <div data-hero-fade className="mt-6 flex items-center gap-1">
          <a href={links.github} target="_blank" rel="noreferrer" className="rounded-md p-2.5 text-slate-dark transition-colors hover:text-paper" aria-label="GitHub (opens in a new tab)">
            <GitHubIcon />
          </a>
          <a href={links.linkedin} target="_blank" rel="noreferrer" className="rounded-md p-2.5 text-slate-dark transition-colors hover:text-paper" aria-label="LinkedIn (opens in a new tab)">
            <LinkedInIcon />
          </a>
          <a href={`mailto:${links.email}`} className="rounded-md p-2.5 text-slate-dark transition-colors hover:text-paper" aria-label={`Email ${links.email}`}>
            <MailIcon />
          </a>
        </div>
      </div>

    </section>
  );
}
