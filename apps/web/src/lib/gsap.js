import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

// Register once; components import from here so plugins are always available.
gsap.registerPlugin(ScrollTrigger, useGSAP);

// Every animation is added under this media query via gsap.matchMedia(), so people who
// prefer reduced motion get the finished, static layout.
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export { gsap, ScrollTrigger, useGSAP };
