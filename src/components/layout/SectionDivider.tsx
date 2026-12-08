import './SectionDivider.css';

interface SectionDividerProps {
  code: string;
  indexLabel: string;
  swarmId: string;
}

export function SectionDivider({ code, indexLabel, swarmId }: SectionDividerProps) {
  return (
    <div
      className="section-divider-bar"
      aria-hidden="true"
      data-swarm-id={swarmId}
      data-swarm-role="line"
    >
      <span className="divider-code">{code}</span>
      <span className="divider-rule" />
      <span className="divider-index">{indexLabel}</span>
    </div>
  );
}
