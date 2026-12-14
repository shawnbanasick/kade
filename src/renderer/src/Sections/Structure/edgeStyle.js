export const POSITIVE_COLOR = '#2166AC';
export const NEGATIVE_COLOR = '#D6604D';
export const BW_COLOR = '#000000';

const WIDTH_SCALE = 3.9;
const MIN_WIDTH = 0.75;

// mode: 'color' | 'bw'
export const getEdgeColor = (r, mode = 'color') =>
  mode === 'bw' ? BW_COLOR : r < 0 ? NEGATIVE_COLOR : POSITIVE_COLOR;

export const getEdgeStrokeWidth = (absR) => Math.max(MIN_WIDTH, WIDTH_SCALE * (absR - 0.1));

export const getArrowLength = (absR) => 5 + 4 * absR;

// Dotted line for negative edges in black/white mode. Round caps on a ~zero-length
// dash give true dots whose diameter equals the stroke width.
export const getEdgeDash = (strokeWidth, isNegative, mode = 'color') =>
  mode === 'bw' && isNegative
    ? {
        strokeDasharray: `${Math.max(2, strokeWidth)} ${Math.max(3, strokeWidth * 2.5)}`,
        strokeLinecap: 'butt',
      }
    : { strokeDasharray: undefined, strokeLinecap: undefined };
