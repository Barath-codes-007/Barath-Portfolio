import { useCallback, useMemo, useState } from 'react';
import { MobileDrawer } from './components/layout/MobileDrawer';
import { NavDock } from './components/layout/NavDock';
import { SectionDivider } from './components/layout/SectionDivider';
import { Toast } from './components/layout/Toast';
import { AboutSection } from './components/sections/AboutSection';
import { ContactSection } from './components/sections/ContactSection';
import { FlagshipsSection } from './components/sections/FlagshipsSection';
import { HeroSection } from './components/sections/HeroSection';
import { MatrixSection } from './components/sections/MatrixSection';
import { SwarmOverlay } from './engine/swarm/SwarmOverlay';
import { useClipboardToast } from './hooks/useClipboardToast';
import { useIntersectionActive, type SectionId } from './hooks/useIntersectionActive';

const SWARM_DONE_KEY = 'barath:swarm:done';

function getInitialSwarmState(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('swarm');

  if (mode === 'off' || mode === '0') return false;
  if (mode === 'on' || mode === '1') return true;

  // Strictly respect OS prefers-reduced-motion by default
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return false;

  // Persistent completion state: transition happens once per session
  try {
    if (window.sessionStorage.getItem(SWARM_DONE_KEY) === '1') {
      return false;
    }
  } catch {
    // Ignore storage access errors
  }

  return true;
}

export function App() {
  const sectionIds = useMemo<SectionId[]>(
    () => ['hero', 'about', 'flagships', 'projects', 'contact'],
    [],
  );
  const activeSection = useIntersectionActive(sectionIds);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [swarmActive, setSwarmActive] = useState<boolean>(getInitialSwarmState);
  const { toastMessage, copyText } = useClipboardToast(3200);

  const handleReplaySwarm = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setSwarmActive(true);
  }, []);

  const handleFinishSwarm = useCallback(() => {
    try {
      window.sessionStorage.setItem(SWARM_DONE_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.classList.remove('has-custom-cursor');
    setSwarmActive(false);
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      {swarmActive && <SwarmOverlay onFinish={handleFinishSwarm} />}

      <NavDock
        activeSection={activeSection}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        onReplaySwarm={handleReplaySwarm}
      />

      <MobileDrawer
        open={mobileMenuOpen}
        activeSection={activeSection}
        onClose={() => setMobileMenuOpen(false)}
        onReplaySwarm={handleReplaySwarm}
      />

      <main id="main-content">
        <HeroSection />

        <SectionDivider
          code="// 01.00 SEC_ABOUT"
          indexLabel="INDEX [01 / 04]"
          swarmId="divider-01"
        />
        <AboutSection />

        <SectionDivider
          code="// 02.00 SEC_FLAGSHIPS"
          indexLabel="INDEX [02 / 04]"
          swarmId="divider-02"
        />
        <FlagshipsSection />

        <SectionDivider
          code="// 03.00 SEC_MATRIX"
          indexLabel="INDEX [03 / 04]"
          swarmId="divider-03"
        />
        <MatrixSection />

        <SectionDivider
          code="// 04.00 SEC_CONTACT"
          indexLabel="INDEX [04 / 04]"
          swarmId="divider-04"
        />
        <ContactSection onCopyEmail={(email) => void copyText(email)} />
      </main>

      <Toast message={toastMessage} />
    </>
  );
}

export default App;
