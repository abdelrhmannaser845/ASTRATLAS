export interface GreekMeanderProps {
  cells?: number;
  className?: string;
}

/**
 * Geometric Attic Greek meander (key) hairline frieze divider.
 * Uses currentColor / CSS variable --meander-color to adapt across
 * Aegean Night, Pentelic Marble Light Mode, and Night Vision Red.
 */
export function GreekMeander({ cells = 18, className }: GreekMeanderProps) {
  const step = 15;
  const width = cells * step;
  const segs: string[] = [];
  for (let i = 0; i < cells; i++) {
    const ox = i * step;
    segs.push(
      `M ${ox} 10 L ${ox + 10} 10 L ${ox + 10} 1 L ${ox + 2.5} 1 L ${ox + 2.5} 6.5 L ${ox + 6.75} 6.5 L ${ox + 6.75} 3.5 M ${ox + 10} 10 L ${ox + 15} 10`
    );
  }
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} 11`}
      preserveAspectRatio="xMidYMid slice"
      className={className ?? 'greek-meander-divider'}
      aria-hidden="true"
    >
      <path
        d={segs.join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.15}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
