const QSortIcon = ({ size = 24, strokeWidth, className = '', ...props }) => {
  const distribution = [1, 2, 3, 4, 3, 2, 1];

  const columnColors = [
    '#B0C4D0',
    '#8BA8B9',
    '#5F8499',
    '#345B70',
    '#5F8499',
    '#8BA8B9',
    '#B0C4D0',
  ];

  const cardWidth = 10;
  const cardHeight = 9;
  const columnGap = 5;
  const rowGap = 6;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 100 64"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {distribution.map((count, col) =>
        Array.from({ length: count }, (_, row) => (
          <rect
            key={`${col}-${row}`}
            x={3 + col * (cardWidth + columnGap)}
            y={7 + row * (cardHeight + rowGap)}
            width={cardWidth}
            height={cardHeight}
            rx={1.2}
            fill={columnColors[col]}
          />
        ))
      )}
    </svg>
  );
};

export default QSortIcon;
