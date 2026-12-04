const DISTRIBUTION = [2, 3, 4, 5, 4, 2, 2];
const SCALE = ['−3', '−2', '−1', '0', '+1', '+2', '+3'];

// Quiet slate palette, with ink reserved for the one card in hand
const CARD_FILL = '#EAF0F3';
const CARD_STROKE = '#C6D2DA';
const CARD_LINES = '#96ABB8';
const AXIS = '#C6D2DA';
const LABEL = '#8499A6';
const INK = '#2C4558';

const PITCH_X = 30;
const PITCH_Y = 24;
const CARD_W = 26;
const CARD_H = 20;
const TOP = 30; // top of the first card row, just below the scale
const LEFT = 15;
const AXIS_Y = 20;
const LABEL_Y = 11;

const cardX = (col) => LEFT + col * PITCH_X;
const cardY = (row) => TOP + row * PITCH_Y;

const lines = (col, row) => `
  M4 5.5 h${10 + ((col + row * 3) % 12)}
  M4 10.5 h${7 + ((col * 3 + row * 5) % 14)}
  M4 15.5 h${8 + ((col * 5 + row * 2) % 10)}
`;

const QSortGraphic = () => {
  const heldCol = 5;
  const heldRow = DISTRIBUTION[heldCol];

  return (
    <svg
      viewBox="0 0 240 160"
      className="h-auto w-full max-w-[280px]"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <filter id="qsort-lift" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor={INK} floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Agreement scale */}
      <line
        x1={cardX(0) + CARD_W / 2}
        x2={cardX(6) + CARD_W / 2}
        y1={AXIS_Y}
        y2={AXIS_Y}
        stroke={AXIS}
        strokeWidth="1"
      />
      {SCALE.map((label, col) => (
        <g key={label}>
          <text
            x={cardX(col) + CARD_W / 2}
            y={LABEL_Y}
            textAnchor="middle"
            fontSize="8"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fill={LABEL}
          >
            {label}
          </text>
          <circle
            cx={cardX(col) + CARD_W / 2}
            cy={AXIS_Y}
            r="2.2"
            fill={col === 3 ? LABEL : '#FFFFFF'}
            stroke={col === 3 ? LABEL : AXIS}
            strokeWidth="1"
          />
        </g>
      ))}

      {/* Placed cards, hanging from the scale */}
      {DISTRIBUTION.map((count, col) =>
        Array.from({ length: count }, (_, row) => (
          <g key={`${col}-${row}`} transform={`translate(${cardX(col)}, ${cardY(row)})`}>
            <rect
              width={CARD_W}
              height={CARD_H}
              rx="3"
              fill={CARD_FILL}
              stroke={CARD_STROKE}
              strokeWidth="0.8"
            />
            <path
              d={lines(col, row)}
              stroke={CARD_LINES}
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        ))
      )}

      {/* Empty slot the held card is heading for */}
      <rect
        x={cardX(heldCol)}
        y={cardY(heldRow)}
        width={CARD_W}
        height={CARD_H}
        rx="3"
        fill="none"
        stroke={CARD_LINES}
        strokeWidth="1"
        strokeDasharray="3 2.5"
      />

      {/* Card in hand, just below its slot */}
      <g
        transform={`translate(${cardX(heldCol) + 10}, ${cardY(heldRow) + 26}) rotate(-7 13 10)`}
        filter="url(#qsort-lift)"
      >
        <rect width={CARD_W} height={CARD_H} rx="3" fill={INK} />
        <path
          d="M4 5.5 h17 M4 10.5 h12 M4 15.5 h15"
          stroke="#FFFFFF"
          strokeOpacity="0.8"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
};

export default QSortGraphic;
