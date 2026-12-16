import React, { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { CustomCursor } from './components/CustomCursor';
import { HeroSection } from './components/HeroSection';
import { ManifestoSection } from './components/ManifestoSection';
import { ProductionsSection } from './components/ProductionsSection';
import { PlaygroundSection } from './components/PlaygroundSection';
import { WordplayStrip } from './components/WordplayStrip';
import { Footer } from './components/Footer';
import { ContactModal } from './components/ContactModal';

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [cursorEnabled, setCursorEnabled] = useState<boolean>(true);
  const [contactOpen, setContactOpen] = useState<boolean>(false);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const sectionIds = ['hero', 'studio', 'productions', 'playground', 'wordplay', 'footer'];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  return (
    <div
      className={`min-h-screen bg-[#090909] text-[#F1F0E9] relative ${
        cursorEnabled ? 'md:cursor-none' : ''
      }`}
    >
      {/* Subtle grain texture across the exhibition */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 noise-layer opacity-40"
      />

      <CustomCursor enabled={cursorEnabled} />

      <Navbar
        activeSection={activeSection}
        onNavigate={scrollToSection}
        onOpenContact={() => setContactOpen(true)}
      />

      <main>
        <HeroSection
          onExploreProductions={() => scrollToSection('productions')}
          onExploreStudio={() => scrollToSection('studio')}
        />
        <ManifestoSection />
        <ProductionsSection />
        <PlaygroundSection
          cursorEnabled={cursorEnabled}
          onToggleCursor={() => setCursorEnabled((prev) => !prev)}
        />
        <WordplayStrip />
      </main>

      <Footer
        onNavigate={scrollToSection}
        onOpenContact={() => setContactOpen(true)}
      />

      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}
