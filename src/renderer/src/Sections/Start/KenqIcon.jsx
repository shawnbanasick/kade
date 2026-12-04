const QAnalysisIcon = ({ size = 32, strokeWidth, className = '', ...props }) => {
  const matrix = [
    [3, 2, 1, 0, 1],
    [2, 3, 2, 1, 0],
    [1, 2, 3, 2, 1],
    [0, 1, 2, 3, 2],
    [1, 0, 1, 2, 3],
  ];

  const colors = ['#DCE6EC', '#B0C4D0', '#7799AD', '#345B70'];

  const cellSize = 15;
  const cellGap = 4;
  const offset = 5;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {matrix.map((row, i) =>
        row.map((value, j) => (
          <rect
            key={`${i}-${j}`}
            x={offset + j * (cellSize + cellGap)}
            y={offset + i * (cellSize + cellGap)}
            width={cellSize}
            height={cellSize}
            rx={1.8}
            fill={colors[value]}
          />
        ))
      )}
    </svg>
  );
};

export default QAnalysisIcon;
