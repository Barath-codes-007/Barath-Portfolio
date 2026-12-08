import { useEffect, useRef } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { SectionId } from '../../hooks/useIntersectionActive';
import './MobileDrawer.css';

interface MobileDrawerProps {
  open: boolean;
  activeSection: SectionId;
  onClose: () => void;
  onReplaySwarm: () => void;
}

const LINKS: Array<{ id: SectionId; code: string; label: string }> = [
  { id: 'hero', code: '00', label: 'Hero Stage' },
  { id: 'about', code: '01', label: 'Background & Philosophy' },
  { id: 'flagships', code: '02', label: 'Flagship Deployments' },
  { id: 'projects', code: '03', label: 'The Systems Matrix' },
  { id: 'contact', code: '04', label: 'Direct Connect' },
];

export function MobileDrawer({
  open,
  activeSection,
  onClose,
  onReplaySwarm,
}: MobileDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="mobile-drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <nav
        id="mobile-nav-drawer"
        className="mobile-drawer"
        aria-label="Mobile navigation"
      >
        <div className="mobile-drawer-head">
          <span className="mobile-drawer-title">// NAVIGATION_INDEX</span>
          <button
            ref={closeBtnRef}
            type="button"
            className="mobile-drawer-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <ul className="mobile-drawer-list">
          {LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`mobile-drawer-link ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <span className="mobile-drawer-code">{item.code}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mobile-drawer-actions">
          <button
            type="button"
            className="btn btn-glass mobile-drawer-replay"
            onClick={() => {
              onClose();
              onReplaySwarm();
            }}
          >
            <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
            <span>Replay Build Sequence</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
