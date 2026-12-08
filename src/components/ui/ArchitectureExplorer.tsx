import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { ArchitectureLayer } from '../../data/flagships';
import { TechTag } from './TechTag';
import './ArchitectureExplorer.css';

interface ArchitectureExplorerProps {
  title: string;
  hint: string;
  layers: ArchitectureLayer[];
}

export function ArchitectureExplorer({ title, hint, layers }: ArchitectureExplorerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIndex, setDisplayedIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectLayer = (nextIndex: number) => {
    if (nextIndex === activeIndex || nextIndex < 0 || nextIndex >= layers.length) return;
    setActiveIndex(nextIndex);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setIsTransitioning(true);
    timerRef.current = window.setTimeout(() => {
      setDisplayedIndex(nextIndex);
      setIsTransitioning(false);
      timerRef.current = null;
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let targetIdx: number | null = null;
    if (event.key === 'ArrowRight') {
      targetIdx = (idx + 1) % layers.length;
    } else if (event.key === 'ArrowLeft') {
      targetIdx = (idx - 1 + layers.length) % layers.length;
    } else if (event.key === 'Home') {
      targetIdx = 0;
    } else if (event.key === 'End') {
      targetIdx = layers.length - 1;
    }

    if (targetIdx !== null) {
      event.preventDefault();
      selectLayer(targetIdx);
      tabRefs.current[targetIdx]?.focus();
    }
  };

  const activeLayer = layers[displayedIndex] ?? layers[0];

  return (
    <div className="arch-explorer" data-swarm-id="flagship-explorer" data-swarm-role="box">
      <div className="arch-explorer-header">
        <span className="arch-explorer-label">{title}</span>
        <span className="arch-explorer-hint">{hint}</span>
      </div>

      <div className="arch-tabs" role="tablist" aria-label={title}>
        {layers.map((layer, index) => {
          const isSelected = index === activeIndex;
          return (
            <button
              key={layer.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`arch-tab-${layer.id}`}
              aria-selected={isSelected}
              aria-controls={`arch-panel-${layer.id}`}
              tabIndex={isSelected ? 0 : -1}
              className={`arch-tab-btn ${isSelected ? 'active' : ''}`}
              onClick={() => selectLayer(index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              data-cursor-label="LAYER"
            >
              {layer.tabLabel}
            </button>
          );
        })}
      </div>

      <div
        id={`arch-panel-${activeLayer.id}`}
        role="tabpanel"
        aria-labelledby={`arch-tab-${activeLayer.id}`}
        tabIndex={0}
        className={`arch-panel ${isTransitioning ? 'is-swapping' : ''}`}
      >
        <div className="arch-panel-eyebrow">{activeLayer.eyebrow}</div>
        <h4 className="arch-panel-title">{activeLayer.title}</h4>
        <p className="arch-panel-desc">{activeLayer.description}</p>

        <ul className="spec-list">
          {activeLayer.specs.map((spec) => (
            <li key={spec}>{spec}</li>
          ))}
        </ul>

        <div className="arch-panel-tags">
          {activeLayer.tags.map((tag) => (
            <TechTag key={tag} label={tag} />
          ))}
        </div>
      </div>
    </div>
  );
}
