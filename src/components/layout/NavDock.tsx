import { Menu, RotateCcw } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import type { SectionId } from '../../hooks/useIntersectionActive';
import './NavDock.css';

interface NavDockProps {
  activeSection: SectionId;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onReplaySwarm: () => void;
}

const NAV_ITEMS: Array<{ id: Exclude<SectionId, 'hero'>; label: string }> = [
  { id: 'about', label: 'About' },
  { id: 'flagships', label: 'Flagships' },
  { id: 'projects', label: 'Matrix' },
  { id: 'contact', label: 'Contact' },
];

export function NavDock({
  activeSection,
  mobileMenuOpen,
  onToggleMobileMenu,
  onReplaySwarm,
}: NavDockProps) {
  return (
    <header className="dock-container" data-swarm-id="nav-dock" data-swarm-role="box">
      <nav className="nav-dock" aria-label="Primary navigation">
        <a
          href="#hero"
          className="nav-brand"
          aria-label="BARATH Home"
          data-cursor-label="HOME"
        >
          <span className="brand-monogram" aria-hidden="true">
            {PROFILE.monogram}
          </span>
          <span className="brand-label">{PROFILE.brand}</span>
        </a>

        <div className="nav-links">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        <div className="dock-right">
          <div className="dock-status" aria-label={`Status: ${PROFILE.availability}`}>
            <span className="pulse-dot" aria-hidden="true" />
            <span className="dock-status-text">{PROFILE.availability}</span>
          </div>

          <button
            type="button"
            className="dock-rebuild-btn"
            onClick={onReplaySwarm}
            aria-label="Replay cursor construction sequence"
            title="Replay construction animation"
            data-cursor-label="REBUILD"
          >
            <RotateCcw size={13} strokeWidth={2.2} aria-hidden="true" />
          </button>

          <a
            href="#contact"
            className="dock-cta"
            data-cursor-label="DISPATCH"
          >
            DISPATCH →
          </a>

          <button
            type="button"
            className="dock-menu-btn"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <Menu size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  );
}
