export type CursorTool = 'arrow' | 'cross' | 'ibeam' | 'pen' | 'dup' | 'ew' | 'ns';

export type BlueprintRole = 'box' | 'media' | 'text' | 'line' | 'group';

export type SwarmActionType =
  | 'type'
  | 'draw'
  | 'drag'
  | 'align'
  | 'resize'
  | 'click'
  | 'connect';

export type AgentSpecialty =
  | 'typo'
  | 'layout'
  | 'comp'
  | 'nav'
  | 'proj'
  | 'design'
  | 'link'
  | 'act';

export type BlueprintTaskState = 'pending' | 'traveling' | 'building' | 'done';

export interface BlueprintTask {
  id: string;
  element: HTMLElement;
  parentId: string | null;
  allowEarlyChildren?: boolean;
  isFixed: boolean;
  isVirtual?: boolean;
  action: SwarmActionType;
  role: BlueprintRole;
  teamRole: AgentSpecialty;
  charCount?: number;
  // Live viewport coordinates (measured via getBoundingClientRect)
  vpX: number;
  vpY: number;
  width: number;
  height: number;
  // Initial document coordinates used strictly for top-to-bottom blueprint ordering
  docX: number;
  docY: number;
  groupMasterId?: string;
  spacingLabel?: string;
  guideAxis?: 'x' | 'y';
  dragOffset?: { dx: number; dy: number };
  connectFromElement?: HTMLElement;
  connectToElement?: HTMLElement;
  duration: number;
  progress: number;
  state: BlueprintTaskState;
  assignedAgentId: number | null;
  // Live runtime feedback coordinates (e.g. typing caret)
  caretX?: number;
  caretY?: number;
  caretH?: number;
}

export type CursorMode =
  | 'intro'
  | 'stagger'
  | 'travel'
  | 'build'
  | 'pause'
  | 'staging'
  | 'complete'
  | 'disperse';

export interface CursorAgent {
  id: number;
  label: string;
  specialty: AgentSpecialty;
  color: string;
  x: number;
  y: number;
  initialX: number;
  initialY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  speedFactor: number;
  tool: CursorTool;
  rotation: number;
  press: number;
  mode: CursorMode;
  staggerRemaining: number;
  pauseRemaining: number;
  taskId: string | null;
  tasksCompleted: number;
  travel?: {
    fromX: number;
    fromY: number;
    elapsed: number;
    duration: number;
    bend: number;
  };
}

export interface ClickRipple {
  id: string;
  x: number;
  y: number;
  color: string;
  progress: number;
}

export type SwarmPhase = 'intro' | 'building' | 'complete' | 'exiting';
