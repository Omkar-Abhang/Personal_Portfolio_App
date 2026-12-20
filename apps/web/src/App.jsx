import AboutSection from './components/AboutSection.jsx';
import AssistantLauncher from './components/assistant/AssistantLauncher.jsx';
import ContactSection from './components/ContactSection.jsx';
import CursorGlow from './components/CursorGlow.jsx';
import Dock from './components/Dock.jsx';
import EducationSection from './components/EducationSection.jsx';
import ExperienceSection from './components/ExperienceSection.jsx';
import Footer from './components/Footer.jsx';
import HeroSection from './components/HeroSection.jsx';
import Navbar from './components/Navbar.jsx';
import ProjectsSection from './components/ProjectsSection.jsx';
import SkillsSection from './components/SkillsSection.jsx';
import SystemDesignLab from './components/SystemDesignLab.jsx';
import { useGlassEffects } from './lib/useGlassEffects.js';
import { usePrefersReducedMotion } from './lib/usePrefersReducedMotion.js';

export default function App() {
  // Motion is CSS plus IntersectionObserver; everything is static with reduced motion.
  const reduce = usePrefersReducedMotion();
  useGlassEffects(reduce);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-blue-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <div className="sky" aria-hidden="true">
        <i className="orb o1" />
        <i className="orb o2" />
        <i className="orb o3" />
        <div className="mesh" />
      </div>
      <CursorGlow reduce={reduce} />
      <Navbar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <ProjectsSection />
        <SystemDesignLab />
        <ExperienceSection />
        <SkillsSection />
        <EducationSection />
        <ContactSection />
      </main>
      <Footer />
      <Dock reduce={reduce} />
      <AssistantLauncher />
    </>
  );
}
