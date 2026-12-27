import { describe, expect, it } from 'vitest';
import { boxesOverlap, type LabelCandidate, layoutLabels } from './labelLayout';

describe('Unified Label Layout Solver', () => {
  it('places highest priority candidates first and resolves collisions via fallback slots', () => {
    const candidates: LabelCandidate[] = [
      {
        id: 'sirius',
        text: 'Sirius',
        x: 300,
        y: 300,
        anchorRadius: 8,
        priority: 0,
        category: 'selected',
        font: '600 11.5px Inter',
        textWidth: 42,
        textHeight: 13,
      },
      {
        id: 'mirzam',
        text: 'Mirzam',
        x: 315,
        y: 300,
        anchorRadius: 6,
        priority: 20,
        category: 'star',
        font: '500 10.5px Inter',
        textWidth: 44,
        textHeight: 12,
      },
      {
        id: 'const:CMa',
        text: 'CANIS MAJOR',
        x: 310,
        y: 300,
        anchorRadius: 0,
        priority: 36,
        category: 'constellation',
        font: '600 9.5px Cinzel',
        textWidth: 74,
        textHeight: 11,
        centered: true,
      },
    ];

    const placed = layoutLabels(candidates, 800, 600);
    expect(placed.length).toBeGreaterThanOrEqual(2);
    expect(placed[0].candidate.id).toBe('sirius');

    // Verify zero pairwise overlaps across all placed labels
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        expect(boxesOverlap(placed[i].box, placed[j].box)).toBe(false);
      }
    }
  });

  it('skips off-screen candidates', () => {
    const placed = layoutLabels(
      [
        {
          id: 'offscreen',
          text: 'Far',
          x: -200,
          y: 200,
          anchorRadius: 5,
          priority: 1,
          category: 'star',
          font: '500 10px Inter',
          textWidth: 20,
          textHeight: 12,
        },
      ],
      800,
      600
    );
    expect(placed).toHaveLength(0);
  });
});
