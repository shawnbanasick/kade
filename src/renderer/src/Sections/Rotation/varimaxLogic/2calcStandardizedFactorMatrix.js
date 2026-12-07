/**
 * Divides each column of the factor matrix by the square root of that
 * column's sum of squares, so every factor has unit length. (3722-3727)
 *
 * @param {number[]} sumSquares - One sum of squares per factor.
 * @param {number[][]} factorMatrix - Rows are variables, columns are factors.
 * @returns {number[][]} The standardized factor matrix.
 */
const calcStandardizedFactorMatrix = (sumSquares, factorMatrix) => {
  const divisors = sumSquares.map(Math.sqrt);

  return factorMatrix.map((row) =>
    row.map((value, k) => (divisors[k] > 0 ? value / divisors[k] : 0))
  );
};
export default calcStandardizedFactorMatrix;
