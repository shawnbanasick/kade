// Edge styling that mimics R's ackwards plot (shared by refreshViz and EdgeLegend)

export const POSITIVE_COLOR = '#2166AC';
export const NEGATIVE_COLOR = '#D6604D';

// R draws line width linearly in |r| (about 4.27 * (|r| - 0.1) points for its boxes).
// WIDTH_SCALE converts that to px for this diagram's node size; raise it for bolder lines.
const WIDTH_SCALE = 3.9;
const MIN_WIDTH = 0.75;

export const getEdgeColor = (r) => (r < 0 ? NEGATIVE_COLOR : POSITIVE_COLOR);

export const getEdgeStrokeWidth = (absR) => Math.max(MIN_WIDTH, WIDTH_SCALE * (absR - 0.1));

// Arrowhead length in px; grows slightly with |r|, as in R.
export const getArrowLength = (absR) => 5 + 4 * absR;
