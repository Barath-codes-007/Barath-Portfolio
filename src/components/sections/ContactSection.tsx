import { Copy, Github } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { GlassCard } from '../ui/GlassCard';
import './ContactSection.css';

interface ContactSectionProps {
  onCopyEmail: (email: string) => void;
}

export function ContactSection({ onCopyEmail }: ContactSectionProps) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const { contact } = PROFILE;

  return (
    <section id="contact" className="section contact-section">
      <div
        ref={ref}
        className={`section-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <GlassCard className="contact-card" crimsonGlow swarmId="contact-card">
          <div className="contact-top-glow" aria-hidden="true" />

          <p className="contact-eyebrow" data-swarm-id="contact-eyebrow" data-swarm-role="text">
            {contact.eyebrow}
          </p>
          <h2 className="contact-heading" data-swarm-id="contact-heading" data-swarm-role="text">
            {contact.heading}
          </h2>
          <p className="contact-desc" data-swarm-id="contact-desc" data-swarm-role="text">
            {contact.description}
          </p>

          <div className="email-action-box" data-swarm-id="contact-email-box" data-swarm-role="box">
            <a
              href={`mailto:${PROFILE.email}`}
              className="email-address-text"
              data-cursor-label="MAIL"
            >
              {PROFILE.email}
            </a>
            <button
              type="button"
              className="btn btn-primary copy-btn"
              onClick={() => onCopyEmail(PROFILE.email)}
              data-cursor-label="COPY"
            >
              <Copy size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>Copy Email Address</span>
            </button>
          </div>

          <div className="social-links-row">
            {contact.socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-pill"
                data-cursor-label="OPEN"
              >
                <Github size={16} strokeWidth={2} aria-hidden="true" />
                <span>{social.label}</span>
              </a>
            ))}
          </div>

          <footer className="footer-meta">
            <p>{contact.colophonLine1}</p>
            <p>{contact.colophonLine2}</p>
          </footer>
        </GlassCard>
      </div>
    </section>
  );
}
