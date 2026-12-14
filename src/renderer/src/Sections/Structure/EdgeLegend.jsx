import {
  NEGATIVE_COLOR,
  POSITIVE_COLOR,
  BW_COLOR,
  getEdgeStrokeWidth,
  getEdgeDash,
} from './edgeStyle';

const WIDTH_VALUES = [0.4, 0.6, 0.8, 1.0];

const ARROW_LENGTH = 8;
const LINE_LENGTH = 34;
const ROW_HEIGHT = 20;
const PADDING_X = 12;
const WIDTH = 130;

const EdgeLegend = ({ colorMode = 'color' }) => {
  const bw = colorMode === 'bw';

  const widthItems = WIDTH_VALUES.map((r) => ({
    key: `abs-${r}`,
    label: r.toFixed(1),
    strokeWidth: getEdgeStrokeWidth(r),
    color: '#000000',
    negative: false,
  }));

  const directionItems = [
    {
      key: 'positive',
      label: 'Positive',
      strokeWidth: getEdgeStrokeWidth(0.6),
      color: bw ? BW_COLOR : POSITIVE_COLOR,
      negative: false,
    },
    {
      key: 'negative',
      label: 'Negative',
      strokeWidth: getEdgeStrokeWidth(0.6),
      color: bw ? BW_COLOR : NEGATIVE_COLOR,
      negative: true,
    },
  ];

  const titleHeight = 24;
  const sectionGap = 12;
  const firstTitleY = 10;
  const firstRowsY = firstTitleY + titleHeight;
  const secondTitleY = firstRowsY + widthItems.length * ROW_HEIGHT + sectionGap;
  const secondRowsY = secondTitleY + titleHeight;
  const height = secondRowsY + directionItems.length * ROW_HEIGHT + 6;

  const renderRows = (items, startY) =>
    items.map((item, i) => {
      const rowY = startY + i * ROW_HEIGHT + ROW_HEIGHT / 2;
      const markerId = `legend-arrow-${item.key}`;
      const tipX = PADDING_X + LINE_LENGTH;
      const shaftEndX = tipX - ARROW_LENGTH;

      const w = item.strokeWidth;
      const lineY = Math.round(rowY - w / 2) + w / 2;
      const dash = getEdgeDash(w, item.negative, colorMode);

      return (
        <g key={item.key}>
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 8"
              markerWidth={ARROW_LENGTH}
              markerHeight={ARROW_LENGTH * 0.8}
              refX={0}
              refY={4}
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path d="M0,0 L10,4 L0,8 z" fill={item.color} />
            </marker>
          </defs>
          <line
            x1={PADDING_X}
            y1={lineY}
            x2={shaftEndX}
            y2={lineY}
            stroke={item.color}
            strokeWidth={w}
            strokeDasharray={dash.strokeDasharray}
            strokeLinecap={dash.strokeLinecap}
            markerEnd={`url(#${markerId})`}
          />
          <text
            x={tipX + 10}
            y={rowY}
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
      {renderRows(widthItems, firstRowsY)}
      <text x={PADDING_X} y={secondTitleY} dominantBaseline="hanging" style={titleStyle}>
        Direction
      </text>
      {renderRows(directionItems, secondRowsY)}
    </svg>
  );
};

export default EdgeLegend;
