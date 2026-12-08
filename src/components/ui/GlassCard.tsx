import type { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  crimsonGlow?: boolean;
  swarmId?: string;
  swarmRole?: 'box' | 'group';
}

export function GlassCard({
  children,
  className = '',
  crimsonGlow = false,
  swarmId,
  swarmRole = 'box',
}: GlassCardProps) {
  return (
    <div
      className={`glass-card ${crimsonGlow ? 'glass-card--crimson' : ''} ${className}`.trim()}
      data-swarm-id={swarmId}
      data-swarm-role={swarmId ? swarmRole : undefined}
    >
      {crimsonGlow && <div className="card-glow-red" aria-hidden="true" />}
      {children}
    </div>
  );
}
