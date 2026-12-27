export interface LabelBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type LabelCategory =
  | 'selected'
  | 'hovered'
  | 'body'
  | 'star'
  | 'constellation'
  | 'dso';

export interface LabelCandidate {
  id: string;
  text: string;
  x: number;
  y: number;
  /** Offset distance from anchor point (0 for centered constellation labels) */
  anchorRadius: number;
  priority: number;
  category: LabelCategory;
  font: string;
  textWidth: number;
  textHeight: number;
  centered?: boolean;
}

export interface PlacedLabel {
  candidate: LabelCandidate;
  drawX: number;
  drawY: number;
  align: 'left' | 'right' | 'center';
  box: LabelBox;
}

export function boxesOverlap(a: LabelBox, b: LabelBox): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Unified priority-ordered label collision solver with multi-slot fallback
 * (right -> left -> top -> bottom) covering stars, planets, DSOs, and constellations.
 */
export function layoutLabels(
  candidates: LabelCandidate[],
  viewportWidth: number,
  viewportHeight: number
): PlacedLabel[] {
  const sorted = [...candidates].sort((a, b) => a.priority - b.priority);
  const placed: PlacedLabel[] = [];
  const boxes: LabelBox[] = [];
  const padX = 4;
  const padY = 2;

  for (let i = 0; i < sorted.length; i++) {
    const c = sorted[i];
    if (
      c.x < -80 ||
      c.x > viewportWidth + 80 ||
      c.y < -40 ||
      c.y > viewportHeight + 40
    ) {
      continue;
    }

    const attempts: {
      drawX: number;
      drawY: number;
      align: 'left' | 'right' | 'center';
      box: LabelBox;
    }[] = c.centered
      ? [
          {
            drawX: c.x,
            drawY: c.y,
            align: 'center',
            box: {
              x: c.x - c.textWidth / 2 - padX,
              y: c.y - c.textHeight / 2 - padY,
              w: c.textWidth + padX * 2,
              h: c.textHeight + padY * 2,
            },
          },
          {
            drawX: c.x,
            drawY: c.y + 15,
            align: 'center',
            box: {
              x: c.x - c.textWidth / 2 - padX,
              y: c.y + 15 - c.textHeight / 2 - padY,
              w: c.textWidth + padX * 2,
              h: c.textHeight + padY * 2,
            },
          },
        ]
      : [
          // 1. Right of star/body
          {
            drawX: c.x + c.anchorRadius + 5,
            drawY: c.y - 1,
            align: 'left',
            box: {
              x: c.x + c.anchorRadius + 5 - padX,
              y: c.y - 1 - c.textHeight / 2 - padY,
              w: c.textWidth + padX * 2,
              h: c.textHeight + padY * 2,
            },
          },
          // 2. Left of star/body
          {
            drawX: c.x - c.anchorRadius - 5,
            drawY: c.y - 1,
            align: 'right',
            box: {
              x: c.x - c.anchorRadius - 5 - c.textWidth - padX,
              y: c.y - 1 - c.textHeight / 2 - padY,
              w: c.textWidth + padX * 2,
              h: c.textHeight + padY * 2,
            },
          },
          // 3. Above star/body
          {
            drawX: c.x,
            drawY: c.y - c.anchorRadius - c.textHeight / 2 - 4,
            align: 'center',
            box: {
              x: c.x - c.textWidth / 2 - padX,
              y: c.y - c.anchorRadius - c.textHeight - 4 - padY,
              w: c.textWidth + padX * 2,
              h: c.textHeight + padY * 2,
            },
          },
          // 4. Below star/body
          {
            drawX: c.x,
            drawY: c.y + c.anchorRadius + c.textHeight / 2 + 4,
            align: 'center',
            box: {
              x: c.x - c.textWidth / 2 - padX,
              y: c.y + c.anchorRadius + 4 - padY,
              w: c.textWidth + padX * 2,
              h: c.textHeight + padY * 2,
            },
          },
        ];

    for (let a = 0; a < attempts.length; a++) {
      const attempt = attempts[a];
      let collides = false;
      for (let j = 0; j < boxes.length; j++) {
        if (boxesOverlap(attempt.box, boxes[j])) {
          collides = true;
          break;
        }
      }
      if (!collides) {
        boxes.push(attempt.box);
        placed.push({
          candidate: c,
          drawX: attempt.drawX,
          drawY: attempt.drawY,
          align: attempt.align,
          box: attempt.box,
        });
        break;
      }
    }
  }

  return placed;
}
