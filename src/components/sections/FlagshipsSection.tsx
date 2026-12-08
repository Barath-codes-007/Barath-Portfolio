import { ArrowUpRight, Github } from 'lucide-react';
import { FLAGSHIP_SUBCARDS, PRIMARY_FLAGSHIP } from '../../data/flagships';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { ArchitectureExplorer } from '../ui/ArchitectureExplorer';
import { GlassCard } from '../ui/GlassCard';
import { TechTag } from '../ui/TechTag';
import './FlagshipsSection.css';

export function FlagshipsSection() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="flagships" className="section">
      <div
        ref={ref}
        className={`section-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <div className="section-header" data-swarm-id="flagships-header" data-swarm-role="text">
          <p className="section-eyebrow">ARCHITECTURAL SHOWCASE</p>
          <h2 className="section-title">Flagship Deployments</h2>
          <p className="section-subtitle">
            End-to-end systems engineered across deterministic civic twins, double-entry
            finance, real-time WebRTC communications, and local computer vision.
          </p>
        </div>

        {/* Highlighted Primary Flagship */}
        <GlassCard className="flagship-primary-card" crimsonGlow swarmId="flagship-primary">
          <div className="flagship-top-row">
            <span className="badge-red">
              <span className="pulse-dot" aria-hidden="true" />
              <span>{PRIMARY_FLAGSHIP.badge}</span>
            </span>
            <span className="flagship-hw-meta">{PRIMARY_FLAGSHIP.hardwareMeta}</span>
          </div>

          <h3 className="flagship-primary-title">{PRIMARY_FLAGSHIP.title}</h3>
          <p className="flagship-primary-desc">{PRIMARY_FLAGSHIP.description}</p>

          <div className="flagship-metrics-row" data-swarm-id="flagship-metrics" data-swarm-role="box">
            {PRIMARY_FLAGSHIP.metrics.map((metric) => (
              <div key={metric.label} className="flagship-metric-box">
                <span className="flagship-metric-val">{metric.value}</span>
                <span className="flagship-metric-lbl">{metric.label}</span>
              </div>
            ))}
          </div>

          <ArchitectureExplorer
            title={PRIMARY_FLAGSHIP.explorerLabel}
            hint={PRIMARY_FLAGSHIP.explorerHint}
            layers={PRIMARY_FLAGSHIP.layers}
          />
        </GlassCard>

        {/* 3-Card Secondary Flagship Subgrid */}
        <div className="flagship-subgrid">
          {FLAGSHIP_SUBCARDS.map((card) => (
            <GlassCard
              key={card.id}
              className="flagship-subcard"
              swarmId={card.id}
              swarmRole="group"
            >
              <div className="subcard-head">
                <span className="badge-red">{card.badge}</span>
                <div className="subcard-links">
                  <span className="status-chip">{card.status}</span>
                  {card.githubUrl && (
                    <a
                      href={card.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-icon-link"
                      aria-label={`${card.title} GitHub repository`}
                      data-cursor-label="CODE"
                    >
                      <Github size={15} strokeWidth={2} aria-hidden="true" />
                    </a>
                  )}
                  {card.demoUrl && (
                    <a
                      href={card.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-icon-link"
                      aria-label={`${card.title} live demo`}
                      data-cursor-label="DEMO"
                    >
                      <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <h3 className="subcard-title">{card.title}</h3>
              <p className="subcard-desc">{card.description}</p>

              <ul className="spec-list">
                {card.specs.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>

              <div className="subcard-footer">
                {card.tags.map((tag) => (
                  <TechTag key={tag} label={tag} />
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
