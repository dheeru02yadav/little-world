import type { ShapeId } from '../content/data';

export const SHAPE_PATHS: Record<ShapeId, string> = {
  circle: 'M50 8 A42 42 0 1 1 49.9 8 Z',
  square: 'M12 12 H88 V88 H12 Z',
  triangle: 'M50 8 L92 88 H8 Z',
  rectangle: 'M4 26 H96 V74 H4 Z',
  oval: 'M50 6 C78 6 90 30 90 50 C90 72 76 94 50 94 C24 94 10 72 10 50 C10 30 22 6 50 6 Z',
  star: 'M50 5 L61 37 L95 37 L68 57 L78 90 L50 70 L22 90 L32 57 L5 37 L39 37 Z',
  heart: 'M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z',
  diamond: 'M50 4 L88 50 L50 96 L12 50 Z',
};
/** straight sides as line segments (for counting) */
export const SHAPE_SIDES: Partial<Record<ShapeId, [number, number, number, number][]>> = {
  triangle: [[50, 8, 92, 88], [92, 88, 8, 88], [8, 88, 50, 8]],
  square: [[12, 12, 88, 12], [88, 12, 88, 88], [88, 88, 12, 88], [12, 88, 12, 12]],
  rectangle: [[4, 26, 96, 26], [96, 26, 96, 74], [96, 74, 4, 74], [4, 74, 4, 26]],
  diamond: [[50, 4, 88, 50], [88, 50, 50, 96], [50, 96, 12, 50], [12, 50, 50, 4]],
};

export function ShapeSvg({ id, color = '#ffcf4a', className = '', face = true, outline = false }: { id: ShapeId; color?: string; className?: string; face?: boolean; outline?: boolean }) {
  return (
    <svg viewBox="-4 -4 108 108" className={className} aria-hidden>
      <path d={SHAPE_PATHS[id]} fill={outline ? 'none' : color} stroke="#5b3a29" strokeWidth={outline ? 4 : 3.5} strokeDasharray={outline ? '7 6' : undefined} strokeLinejoin="round" />
      {face && !outline && (
        <g transform={`translate(50 ${id === 'triangle' ? 62 : id === 'heart' ? 42 : 50})`}>
          <circle cx="-9" cy="-3" r="3.2" fill="#5b3a29" /><circle cx="9" cy="-3" r="3.2" fill="#5b3a29" />
          <circle cx="-7.8" cy="-4.2" r="1" fill="#fff" /><circle cx="10.2" cy="-4.2" r="1" fill="#fff" />
          <path d="M-6 4 Q0 9 6 4" fill="none" stroke="#5b3a29" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="-15" cy="4" r="3" fill="#ff8a80" opacity="0.5" /><circle cx="15" cy="4" r="3" fill="#ff8a80" opacity="0.5" />
        </g>
      )}
    </svg>
  );
}
