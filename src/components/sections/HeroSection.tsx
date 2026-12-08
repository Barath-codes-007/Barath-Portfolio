import { useState } from 'react';
import { PROFILE } from '../../data/profile';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { AuroraCanvas } from '../../engine/aurora/AuroraCanvas';
import './HeroSection.css';

export function HeroSection() {
  const reducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleFrameMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 7 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <section id="hero" className="hero-section">
      <AuroraCanvas heroId="hero" />

      {/* 3 Structural vertical guide hairlines */}
      <div className="hero-bg-grid" aria-hidden="true">
        <span className="hero-grid-line hero-grid-line--1" />
        <span className="hero-grid-line hero-grid-line--2" />
        <span className="hero-grid-line hero-grid-line--3" />
      </div>

      <div className="hero-container">
        {/* Background Display Wordmark */}
        <div
          className="hero-wordmark-wrap"
          aria-hidden="true"
          data-swarm-id="hero-wordmark"
          data-swarm-role="box"
        >
          <svg
            viewBox="0 0 1000 215"
            className="hero-wordmark-svg"
            preserveAspectRatio="xMidYMid meet"
          >
            <text
              x="500"
              y="194"
              textAnchor="middle"
              textLength="1000"
              lengthAdjust="spacingAndGlyphs"
            >
              PORTFOLIO
            </text>
          </svg>
        </div>

        {/* 3-Column Stage Grid */}
        <div className="hero-stage-grid">
          {/* Left Flank */}
          <div className="hero-left-flank">
            <p className="hero-script" data-swarm-id="hero-script" data-swarm-role="text">
              {PROFILE.greeting}
            </p>

            <h1 className="hero-name" data-swarm-id="hero-name" data-swarm-role="box">
              {PROFILE.heroName}
            </h1>

            <div className="hero-role-pill" data-swarm-id="hero-role" data-swarm-role="box">
              <span className="pulse-dot" aria-hidden="true" />
              <span>{PROFILE.rolePill}</span>
            </div>

            <p className="hero-bio" data-swarm-id="hero-bio" data-swarm-role="text">
              {PROFILE.heroSummaryParts.prefix}
              <strong>{PROFILE.heroSummaryParts.strong1}</strong>
              {PROFILE.heroSummaryParts.middle}
              <strong>{PROFILE.heroSummaryParts.strong2}</strong>
              {PROFILE.heroSummaryParts.suffix}
            </p>

            <div className="hero-actions">
              <a
                href="#contact"
                className="btn btn-crimson"
                data-swarm-id="hero-cta-primary"
                data-swarm-role="box"
                data-cursor-label="DISPATCH"
              >
                INITIATE DISPATCH →
              </a>
              <a
                href="#flagships"
                className="btn btn-glass"
                data-swarm-id="hero-cta-secondary"
                data-swarm-role="box"
                data-cursor-label="INSPECT"
              >
                EXPLORE ARCHITECTURE
              </a>
            </div>

            <div className="hero-stats-row" data-swarm-id="hero-stats" data-swarm-role="box">
              {PROFILE.heroStats.map((stat) => (
                <div key={stat.label} className="hero-stat-box">
                  <span className="stat-val">{stat.value}</span>
                  <span className="stat-lbl">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Center Column: Geometric BR Laboratory Emblem & Interactive Frame */}
          <div className="hero-center-col">
            <div
              className="hero-cutout-wrap"
              onPointerMove={handleFrameMove}
              onPointerLeave={resetTilt}
              data-swarm-id="hero-centerpiece"
              data-swarm-role="media"
            >
              <div className="hero-portrait-panel" aria-hidden="true" />
              <div
                className="hero-portrait-frame"
                style={{
                  transform: reducedMotion
                    ? undefined
                    : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                {/* Architectural Emblem & Telemetry Vector Schematic */}
                <svg
                  viewBox="0 0 360 450"
                  className="lab-emblem-svg"
                  role="img"
                  aria-label="BARATH independent engineering laboratory geometric emblem"
                >
                  <defs>
                    <pattern
                      id="labGrid"
                      width="24"
                      height="24"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 24 0 L 0 0 0 24"
                        fill="none"
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="0.75"
                      />
                    </pattern>
                    <radialGradient id="coreGlow" cx="50%" cy="46%" r="52%">
                      <stop offset="0%" stopColor="rgba(239,68,68,0.28)" />
                      <stop offset="60%" stopColor="rgba(239,68,68,0.06)" />
                      <stop offset="100%" stopColor="rgba(5,5,5,0)" />
                    </radialGradient>
                  </defs>

                  <rect width="360" height="450" fill="#09090b" />
                  <rect width="360" height="450" fill="url(#labGrid)" />
                  <rect width="360" height="450" fill="url(#coreGlow)" />

                  {/* Corner calibration marks */}
                  <g stroke="rgba(255,255,255,0.45)" strokeWidth="1.2">
                    <path d="M 18 32 L 18 18 L 32 18" fill="none" />
                    <path d="M 328 18 L 342 18 L 342 32" fill="none" />
                    <path d="M 18 418 L 18 432 L 32 432" fill="none" />
                    <path d="M 328 432 L 342 432 L 342 418" fill="none" />
                  </g>

                  {/* Top telemetry header */}
                  <text
                    x="28"
                    y="42"
                    fill="rgba(255,255,255,0.5)"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="10"
                    letterSpacing="2"
                  >
                    SYS.ARCH // IN-007
                  </text>
                  <text
                    x="332"
                    y="42"
                    textAnchor="end"
                    fill="#ef4444"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="10"
                    letterSpacing="1.6"
                  >
                    100% DETERMINISTIC
                  </text>

                  {/* Concentric precision rings */}
                  <circle
                    cx="180"
                    cy="205"
                    r="128"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="180"
                    cy="205"
                    r="98"
                    fill="none"
                    stroke="rgba(239,68,68,0.45)"
                    strokeWidth="1.2"
                  />
                  <g className="lab-emblem-orbit">
                    <circle
                      cx="180"
                      cy="205"
                      r="113"
                      fill="none"
                      stroke="rgba(239,68,68,0.8)"
                      strokeWidth="1.5"
                      strokeDasharray="48 260"
                    />
                    <circle cx="180" cy="92" r="3.5" fill="#ef4444" />
                  </g>

                  {/* Crosshair axes */}
                  <line
                    x1="180"
                    y1="56"
                    x2="180"
                    y2="354"
                    stroke="rgba(255,255,255,0.09)"
                    strokeWidth="1"
                  />
                  <line
                    x1="34"
                    y1="205"
                    x2="326"
                    y2="205"
                    stroke="rgba(255,255,255,0.09)"
                    strokeWidth="1"
                  />

                  {/* Monumental BR Geometric Emblem */}
                  <rect
                    x="118"
                    y="151"
                    width="124"
                    height="108"
                    fill="#0c0c0f"
                    stroke="#ef4444"
                    strokeWidth="1.5"
                  />
                  <text
                    x="180"
                    y="227"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontFamily="'Bebas Neue', sans-serif"
                    fontSize="78"
                    letterSpacing="6"
                  >
                    BR
                  </text>
                  <text
                    x="180"
                    y="249"
                    textAnchor="middle"
                    fill="#ef4444"
                    fontFamily="'JetBrains Mono', monospace"
                    fontSize="9"
                    fontWeight="700"
                    letterSpacing="2.4"
                  >
                    BARATH RAJ LAB
                  </text>

                  {/* Domain nodes around ring */}
                  <g fontFamily="'JetBrains Mono', monospace" fontSize="9" fill="#c4c4cb">
                    <rect
                      x="38"
                      y="96"
                      width="56"
                      height="20"
                      fill="#050505"
                      stroke="rgba(255,255,255,0.18)"
                    />
                    <text x="66" y="109" textAnchor="middle">
                      AI / CV
                    </text>

                    <rect
                      x="266"
                      y="96"
                      width="56"
                      height="20"
                      fill="#050505"
                      stroke="rgba(255,255,255,0.18)"
                    />
                    <text x="294" y="109" textAnchor="middle">
                      SYSTEMS
                    </text>

                    <rect
                      x="38"
                      y="294"
                      width="56"
                      height="20"
                      fill="#050505"
                      stroke="rgba(255,255,255,0.18)"
                    />
                    <text x="66" y="307" textAnchor="middle">
                      WEBRTC
                    </text>

                    <rect
                      x="266"
                      y="294"
                      width="56"
                      height="20"
                      fill="#050505"
                      stroke="rgba(255,255,255,0.18)"
                    />
                    <text x="294" y="307" textAnchor="middle">
                      WEBGL
                    </text>
                  </g>
                </svg>
                <div className="hero-portrait-fade" aria-hidden="true" />
              </div>

              <div className="cutout-status-badge">
                <span className="pulse-dot" aria-hidden="true" />
                <span>{PROFILE.statusBadge}</span>
              </div>
            </div>
          </div>

          {/* Right Flank */}
          <div className="hero-right-flank">
            <div className="hud-stack">
              {PROFILE.telemetryCards.map((card) => (
                <article
                  key={card.id}
                  className="hud-card"
                  data-swarm-id={card.id}
                  data-swarm-role="group"
                >
                  <div className="hud-card-top">
                    <span className="hud-index">{card.index}</span>
                    <span className="hud-tag">{card.tag}</span>
                  </div>
                  <h2 className="hud-title">{card.title}</h2>
                  <p className="hud-desc">{card.description}</p>
                </article>
              ))}
            </div>

            <div className="hero-tech-tags" data-swarm-id="hero-tags" data-swarm-role="box">
              {PROFILE.heroStackTags.map((tag) => (
                <span key={tag} className="hero-tech-pill">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
