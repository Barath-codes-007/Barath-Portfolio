import { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Github } from 'lucide-react';
import {
  ARCHIVE_PROJECTS,
  MATRIX_FILTERS,
  MATRIX_PROJECTS,
  type MatrixCategory,
} from '../../data/matrix';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { GlassCard } from '../ui/GlassCard';
import { TechTag } from '../ui/TechTag';
import './MatrixSection.css';

export function MatrixSection() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const [activeCategory, setActiveCategory] = useState<MatrixCategory>('all');
  const [archiveExpanded, setArchiveExpanded] = useState(false);

  const visibleProjects = useMemo(() => {
    if (activeCategory === 'all') return MATRIX_PROJECTS;
    return MATRIX_PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const activeFilterLabel =
    MATRIX_FILTERS.find((f) => f.id === activeCategory)?.label ?? 'All Systems';

  return (
    <section id="projects" className="section">
      <div
        ref={ref}
        className={`section-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <div className="section-header" data-swarm-id="matrix-header" data-swarm-role="text">
          <p className="section-eyebrow">ENGINEERING INDEX</p>
          <h2 className="section-title">The Systems Matrix</h2>
          <p className="section-subtitle">
            Specialized architectures spanning deterministic mathematical engines, hardware
            GATT/WebSocket bridges, voice-synced AI studios, and WebGL/Canvas simulations.
          </p>
        </div>

        <div
          className="bento-controls"
          role="group"
          aria-label="Filter projects by domain"
          data-swarm-id="matrix-filters"
          data-swarm-role="box"
        >
          {MATRIX_FILTERS.map((filter) => {
            const isActive = activeCategory === filter.id;
            const label =
              filter.id === 'all'
                ? `${filter.label} (${MATRIX_PROJECTS.length})`
                : filter.label;
            return (
              <button
                key={filter.id}
                type="button"
                className={`filter-pill ${isActive ? 'active' : ''}`}
                aria-pressed={isActive}
                onClick={() => setActiveCategory(filter.id)}
                data-cursor-label="FILTER"
              >
                {label}
              </button>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {visibleProjects.length} systems in {activeFilterLabel}.
        </p>

        <div className="bento-grid">
          {visibleProjects.map((project) => (
            <GlassCard
              key={project.id}
              className="bento-card"
              swarmId={`matrix-${project.id}`}
              swarmRole="group"
            >
              <div className="bento-card-top">
                <span className="badge-red">{project.categoryBadge}</span>
                <div className="bento-card-meta">
                  <span
                    className={`status-chip status-chip--${project.status
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')}`}
                  >
                    {project.status}
                  </span>
                  <span className="sys-code">{project.sysCode}</span>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-icon-link"
                    aria-label={`${project.title} GitHub repository`}
                    data-cursor-label="CODE"
                  >
                    <Github size={14} strokeWidth={2} aria-hidden="true" />
                  </a>
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-icon-link"
                      aria-label={`${project.title} live demo`}
                      data-cursor-label="DEMO"
                    >
                      <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              <h3 className="bento-title">{project.title}</h3>
              <p className="bento-desc">{project.description}</p>

              <div className="bento-footer">
                {project.tags.map((tag) => (
                  <TechTag key={tag} label={tag} />
                ))}
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Expandable Extended Repository Archive */}
        <div className="archive-drawer-wrap">
          <button
            type="button"
            className="archive-toggle-btn"
            aria-expanded={archiveExpanded}
            aria-controls="extended-repo-archive"
            onClick={() => setArchiveExpanded((prev) => !prev)}
            data-cursor-label={archiveExpanded ? 'COLLAPSE' : 'EXPAND'}
          >
            <span>
              {archiveExpanded
                ? 'Hide Extended Repository Archive'
                : `Explore Extended Repository Archive (+${ARCHIVE_PROJECTS.length} Builds)`}
            </span>
            {archiveExpanded ? (
              <ChevronUp size={16} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <ChevronDown size={16} strokeWidth={2.2} aria-hidden="true" />
            )}
          </button>

          {archiveExpanded && (
            <div id="extended-repo-archive" className="bento-grid archive-grid">
              {ARCHIVE_PROJECTS.map((project) => (
                <GlassCard key={project.id} className="bento-card">
                  <div className="bento-card-top">
                    <span className="badge-red">{project.categoryBadge}</span>
                    <div className="bento-card-meta">
                      <span
                        className={`status-chip status-chip--${project.status
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')}`}
                      >
                        {project.status}
                      </span>
                      <span className="sys-code">{project.sysCode}</span>
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="card-icon-link"
                        aria-label={`${project.title} GitHub repository`}
                        data-cursor-label="CODE"
                      >
                        <Github size={14} strokeWidth={2} aria-hidden="true" />
                      </a>
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-icon-link"
                          aria-label={`${project.title} live demo`}
                          data-cursor-label="DEMO"
                        >
                          <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  <h3 className="bento-title">{project.title}</h3>
                  <p className="bento-desc">{project.description}</p>

                  <div className="bento-footer">
                    {project.tags.map((tag) => (
                      <TechTag key={tag} label={tag} />
                    ))}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
