import { NEGATIVE_COLOR, POSITIVE_COLOR, getEdgeStrokeWidth } from './edgeStyle';

// Mimics the legend of R's ackwards plot: line width for |r|, colour for direction.
// Renders as pure SVG so it exports correctly with html-to-image.

const WIDTH_ITEMS = [0.4, 0.6, 0.8, 1.0].map((r) => ({
  key: `abs-${r}`,
  label: r.toFixed(1),
  strokeWidth: getEdgeStrokeWidth(r),
  color: '#000000',
}));

const DIRECTION_ITEMS = [
  {
    key: 'positive',
    label: 'Positive',
    strokeWidth: getEdgeStrokeWidth(0.6),
    color: POSITIVE_COLOR,
  },
  {
    key: 'negative',
    label: 'Negative',
    strokeWidth: getEdgeStrokeWidth(0.6),
    color: NEGATIVE_COLOR,
  },
];

const ARROW_LENGTH = 8;
const LINE_LENGTH = 34;
const ROW_HEIGHT = 20;
const PADDING_X = 12;
const WIDTH = 130;

const EdgeLegend = () => {
  const titleHeight = 24;
  const sectionGap = 12;
  const firstTitleY = 10;
  const firstRowsY = firstTitleY + titleHeight;
  const secondTitleY = firstRowsY + WIDTH_ITEMS.length * ROW_HEIGHT + sectionGap;
  const secondRowsY = secondTitleY + titleHeight;
  const height = secondRowsY + DIRECTION_ITEMS.length * ROW_HEIGHT + 6;

  const renderRows = (items, startY) =>
    items.map((item, i) => {
      const y = startY + i * ROW_HEIGHT + ROW_HEIGHT / 2;
      const markerId = `legend-arrow-${item.key}`;
      return (
        <g key={item.key}>
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 8"
              markerWidth={ARROW_LENGTH}
              markerHeight={ARROW_LENGTH * 0.8}
              refX={10}
              refY={4}
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path d="M0,0 L10,4 L0,8 z" fill={item.color} />
            </marker>
          </defs>
          <line
            x1={PADDING_X}
            y1={y}
            x2={PADDING_X + LINE_LENGTH}
            y2={y}
            stroke={item.color}
            strokeWidth={item.strokeWidth}
            markerEnd={`url(#${markerId})`}
          />
          <text
            x={PADDING_X + LINE_LENGTH + 10}
            y={y}
            dominantBaseline="middle"
            style={{ fontSize: 10, fontFamily: 'sans-serif', fill: '#333' }}
          >
            {item.label}
          </text>
        </g>
      );
    });

  const titleStyle = { fontSize: 11, fontFamily: 'sans-serif', fill: '#000' };

  return (
    <svg width={WIDTH} height={height} style={{ overflow: 'visible' }}>
      <rect
        x={0}
        y={0}
        width={WIDTH}
        height={height}
        fill="white"
        stroke="#cccccc"
        strokeWidth={1}
        rx={4}
      />

      <text x={PADDING_X} y={firstTitleY} dominantBaseline="hanging" style={titleStyle}>
        |r|
      </text>
      {renderRows(WIDTH_ITEMS, firstRowsY)}

      <text x={PADDING_X} y={secondTitleY} dominantBaseline="hanging" style={titleStyle}>
        Direction
      </text>
      {renderRows(DIRECTION_ITEMS, secondRowsY)}
    </svg>
  );
};

export default EdgeLegend;
