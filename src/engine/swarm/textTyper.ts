interface TextSegment {
  originalNode: Text;
  visibleNode: Text;
  ghostSpan: HTMLSpanElement;
  fullText: string;
}

export interface TypingSession {
  element: HTMLElement;
  segments: TextSegment[];
  totalChars: number;
  lastShownChars: number;
}

export function beginTypingSession(element: HTMLElement): TypingSession {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    const t = current as Text;
    if (
      t.nodeValue &&
      t.nodeValue.length > 0 &&
      t.parentElement &&
      !t.parentElement.hasAttribute('data-swarm-ghost')
    ) {
      textNodes.push(t);
    }
    current = walker.nextNode();
  }

  const segments: TextSegment[] = [];
  let totalChars = 0;

  for (const originalNode of textNodes) {
    const fullText = originalNode.nodeValue ?? '';
    const parent = originalNode.parentNode;
    if (!parent) continue;

    const visibleNode = document.createTextNode('');
    const ghostSpan = document.createElement('span');
    ghostSpan.setAttribute('data-swarm-ghost', '1');
    ghostSpan.style.opacity = '0';
    ghostSpan.style.pointerEvents = 'none';
    ghostSpan.style.userSelect = 'none';
    ghostSpan.textContent = fullText;

    parent.insertBefore(visibleNode, originalNode);
    parent.insertBefore(ghostSpan, originalNode);
    parent.removeChild(originalNode);

    segments.push({
      originalNode,
      visibleNode,
      ghostSpan,
      fullText,
    });
    totalChars += fullText.length;
  }

  return {
    element,
    segments,
    totalChars,
    lastShownChars: -1,
  };
}

export function updateTypingSession(
  session: TypingSession,
  progress: number,
): { caretX: number; caretY: number; caretH: number; typedNewChar: boolean } {
  // Subtle ease-in-out character cadence with micro-pauses feel
  const clamped = Math.max(0, Math.min(1, progress));
  const targetChars =
    clamped >= 1 ? session.totalChars : Math.floor(clamped * session.totalChars);
  const typedNewChar = targetChars > session.lastShownChars;
  session.lastShownChars = targetChars;

  let remaining = targetChars;
  let activeSegment: TextSegment | undefined;

  for (const seg of session.segments) {
    if (remaining >= seg.fullText.length) {
      seg.visibleNode.nodeValue = seg.fullText;
      seg.ghostSpan.textContent = '';
      remaining -= seg.fullText.length;
      activeSegment = seg;
    } else if (remaining > 0) {
      seg.visibleNode.nodeValue = seg.fullText.slice(0, remaining);
      seg.ghostSpan.textContent = seg.fullText.slice(remaining);
      remaining = 0;
      if (!activeSegment || activeSegment !== seg) {
        activeSegment = seg;
      }
    } else {
      seg.visibleNode.nodeValue = '';
      seg.ghostSpan.textContent = seg.fullText;
      if (!activeSegment) {
        activeSegment = seg;
      }
    }
  }

  // Measure live caret coordinates via Range or ghostSpan
  const hostRect = session.element.getBoundingClientRect();
  let caretX = hostRect.left;
  let caretY = hostRect.top;
  let caretH = Math.min(36, Math.max(14, hostRect.height));

  if (activeSegment && typeof document.createRange === 'function') {
    try {
      if (activeSegment.ghostSpan.textContent && activeSegment.ghostSpan.firstChild) {
        const ghostRects = activeSegment.ghostSpan.getClientRects();
        if (ghostRects.length > 0 && ghostRects[0].height > 0) {
          caretX = ghostRects[0].left;
          caretY = ghostRects[0].top;
          caretH = ghostRects[0].height;
          return { caretX, caretY, caretH, typedNewChar };
        }
      }

      const range = document.createRange();
      const len = activeSegment.visibleNode.nodeValue?.length ?? 0;
      range.setStart(activeSegment.visibleNode, len);
      range.setEnd(activeSegment.visibleNode, len);
      const rects = range.getClientRects();
      if (rects.length > 0 && rects[0].height > 0) {
        caretX = rects[0].right;
        caretY = rects[0].top;
        caretH = rects[0].height;
      }
    } catch {
      // Fallback to host rect
    }
  }

  return { caretX, caretY, caretH, typedNewChar };
}

export function restoreTypingSession(session: TypingSession): void {
  for (const seg of session.segments) {
    const parent = seg.visibleNode.parentNode ?? seg.ghostSpan.parentNode;
    if (parent) {
      seg.originalNode.nodeValue = seg.fullText;
      parent.insertBefore(seg.originalNode, seg.visibleNode);
      seg.visibleNode.remove();
      seg.ghostSpan.remove();
    }
  }
  session.segments.length = 0;
}
