export type CursorTool = 'arrow' | 'cross' | 'ibeam' | 'pen' | 'dup';

export type BlueprintRole = 'box' | 'media' | 'text' | 'line' | 'group';

export interface BlueprintTask {
  id: string;
  element: HTMLElement;
  role: BlueprintRole;
  x: number; // document-relative left
  y: number; // document-relative top
  width: number;
  height: number;
  groupOrigin?: { x: number; y: number };
  spacingLabel?: string;
  guideAxis?: 'x' | 'y';
  duration: number;
  progress: number;
  state: 'pending' | 'active' | 'done';
  assignedAgentId: number | null;
}

export interface CursorAgent {
  id: number;
  color: string;
  x: number; // viewport x
  y: number; // viewport y
  vx: number;
  vy: number;
  tool: CursorTool;
  rotation: number;
  press: number;
  mode: 'flock' | 'travel' | 'build' | 'disperse';
  taskId: string | null;
  travel?: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    elapsed: number;
    duration: number;
    bend: number;
  };
}

export type SwarmPhase = 'intro' | 'building' | 'complete' | 'exiting';
