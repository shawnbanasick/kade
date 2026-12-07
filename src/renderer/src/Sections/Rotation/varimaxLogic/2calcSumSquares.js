const calcSumSquares = (factorsForRotation) => {
  if (!factorsForRotation.length) return [];

  const sumSquares = new Array(factorsForRotation[0].length).fill(0);
  for (const row of factorsForRotation) {
    for (let i = 0; i < sumSquares.length; i++) {
      sumSquares[i] += row[i] * row[i];
    }
  }
  return sumSquares;
};

export default calcSumSquares;
