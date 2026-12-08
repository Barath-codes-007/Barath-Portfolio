import { PROFILE } from '../../data/profile';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { GlassCard } from '../ui/GlassCard';
import { TechTag } from '../ui/TechTag';
import './AboutSection.css';

export function AboutSection() {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const { about } = PROFILE;

  return (
    <section id="about" className="section">
      <div
        ref={ref}
        className={`section-container reveal-block ${isVisible ? 'is-visible' : ''}`}
      >
        <div className="section-header" data-swarm-id="about-header" data-swarm-role="text">
          <p className="section-eyebrow">{about.eyebrow}</p>
          <h2 className="section-title">{about.heading}</h2>
        </div>

        <GlassCard className="about-grid" swarmId="about-card">
          <div className="about-narrative">
            {about.paragraphs.map((p, idx) => (
              <p key={idx} className="about-paragraph">
                {p.lead}
                <strong>{p.strong1}</strong>
                {p.mid}
                <strong>{p.strong2}</strong>
                {p.tail}
              </p>
            ))}

            <blockquote className="about-quote" data-swarm-id="about-quote" data-swarm-role="text">
              {about.quote}
            </blockquote>
          </div>

          <div className="about-principles">
            {about.principles.map((item) => (
              <div
                key={item.number}
                className="principle-item"
                data-swarm-id={`principle-${item.number}`}
                data-swarm-role="group"
              >
                <span className="principle-num">{item.number}</span>
                <div className="principle-body">
                  <h3 className="principle-title">{item.title}</h3>
                  <p className="principle-desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <div className="skills-band" data-swarm-id="skills-stack" data-swarm-role="box">
          <div className="skills-band-head" data-swarm-id="skills-header" data-swarm-role="text">
            <p className="section-eyebrow">{about.skillsEyebrow}</p>
            <h3 className="skills-band-title">{about.skillsTitle}</h3>
          </div>
          <div className="skills-grid">
            {about.techStack.map((pillar) => (
              <GlassCard
                key={pillar.id}
                className="skill-card"
                swarmId={pillar.id}
                swarmRole="group"
              >
                <div className="skill-card-top">
                  <span className="skill-code">{pillar.code}</span>
                </div>
                <h4 className="skill-title">{pillar.title}</h4>
                <p className="skill-desc">{pillar.summary}</p>
                <div className="skill-tags">
                  {pillar.tools.map((tool) => (
                    <TechTag key={tool} label={tool} />
                  ))}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
