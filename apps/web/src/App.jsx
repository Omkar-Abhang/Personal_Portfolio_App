import AboutSection from './components/AboutSection.jsx';
import ArchitectureLab from './components/ArchitectureLab.jsx';
import ContactSection from './components/ContactSection.jsx';
import EducationSection from './components/EducationSection.jsx';
import ExperienceSection from './components/ExperienceSection.jsx';
import Footer from './components/Footer.jsx';
import HeroSection from './components/HeroSection.jsx';
import Navbar from './components/Navbar.jsx';
import ProjectsSection from './components/ProjectsSection.jsx';
import SkillsSection from './components/SkillsSection.jsx';
import { ScrollTrigger, useGSAP } from './lib/gsap.js';

export default function App() {
  // Motion is deliberately limited to moments that carry meaning: the hero load sequence,
  // the Results count-up, the Experience rail and the pinned Architecture Lab.
  // Web fonts change text heights, so re-measure scroll triggers once they're in.
  useGSAP(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  });

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-blue-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <ArchitectureLab />
        <SkillsSection />
        <EducationSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
