/**
 * Between-level edges for the bass-ackwards method (PCA + varimax), computed
 * as factor-score correlations with Waller's (2007) W'RW algebra and
 * sign-aligned to each factor's primary parent (as the R package `ackwards` does).
 *
 * Orientation used throughout: a "level" is a factors x sorts matrix of loadings
 * (level 1 must therefore be wrapped as [loadings]).
 */

const transpose = (m) => m[0].map((_, j) => m.map((row) => row[j]));

const multiply = (a, b) => {
  const bT = transpose(b);
  return a.map((row) => bT.map((col) => row.reduce((sum, v, i) => sum + v * col[i], 0)));
};

/** Gauss-Jordan inverse with partial pivoting. Singular input yields NaN/Infinity entries. */
export const invert = (matrix) => {
  const n = matrix.length;
  const a = matrix.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);

  for (let c = 0; c < n; c++) {
    let pivot = c;
    for (let r = c + 1; r < n; r++) {
      if (Math.abs(a[r][c]) > Math.abs(a[pivot][c])) pivot = r;
    }
    [a[c], a[pivot]] = [a[pivot], a[c]];

    const divisor = a[c][c];
    for (let j = 0; j < 2 * n; j++) a[c][j] /= divisor;

    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const factor = a[r][c];
      if (factor === 0) continue;
      for (let j = 0; j < 2 * n; j++) a[r][j] -= factor * a[c][j];
    }
  }

  return a.map((row) => row.slice(n));
};

/**
 * Component score weights W = A (A'A)^-1 for one level.
 *
 * @param {number[][]} level - factors x sorts loadings
 * @returns {number[][]} sorts x factors weights
 */
export const calcScoreWeights = (level) => {
  const A = transpose(level); // sorts x factors
  const AtA = multiply(level, A); // factors x factors
  return multiply(A, invert(AtA));
};

/**
 * Raw (unaligned) correlation between the scores of two weight sets: Wa' R Wb.
 *
 * @param {number[][]} Wa - sorts x ka
 * @param {number[][]} Wb - sorts x kb
 * @param {number[][]} R - sorts x sorts correlation matrix
 * @returns {number[][]} ka x kb
 */
export const calcScoreCorrelations = (Wa, Wb, R) => multiply(multiply(transpose(Wa), R), Wb);

/**
 * Sign-aligns a chain of edge matrices to primary-parent lineage.
 * Level 1 is anchored so its loadings sum to a positive value; every deeper
 * factor is flipped so its edge to its primary parent (the factor in the level
 * above with the largest |r|) is positive.
 *
 * @param {number[][]} firstLevel - factors x sorts loadings of level 1 (one factor)
 * @param {number[][][]} rawEdges - rawEdges[j] is k_j x k_(j+1)
 * @returns {number[][][]} aligned edge matrices, same shape as rawEdges
 */
export const alignEdgeSigns = (firstLevel, rawEdges) => {
  let parentSigns = firstLevel.map((factor) =>
    factor.reduce((sum, v) => sum + v, 0) >= 0 ? 1 : -1
  );

  return rawEdges.map((edges) => {
    const childCount = edges[0].length;
    const childSigns = [];

    for (let j = 0; j < childCount; j++) {
      let parent = 0;
      for (let i = 1; i < edges.length; i++) {
        if (Math.abs(edges[i][j]) > Math.abs(edges[parent][j])) parent = i;
      }
      childSigns.push(parentSigns[parent] * edges[parent][j] >= 0 ? 1 : -1);
    }

    const aligned = edges.map((row, i) => row.map((r, j) => parentSigns[i] * childSigns[j] * r));

    parentSigns = childSigns;
    return aligned;
  });
};

/**
 * Sign-aligned score-correlation edges between every pair of adjacent levels.
 *
 * @param {number[][][]} levels - each level is factors x sorts (wrap level 1 as [loadings])
 * @param {number[][]} R - sorts x sorts correlation matrix used for the extraction
 * @returns {number[][][]} edges[j] is (factors at level j) x (factors at level j+1)
 */
export const calcAlignedScoreEdges = (levels, R) => {
  const weights = levels.map(calcScoreWeights);
  const rawEdges = [];
  for (let j = 0; j < levels.length - 1; j++) {
    rawEdges.push(calcScoreCorrelations(weights[j], weights[j + 1], R));
  }
  return alignEdgeSigns(levels[0], rawEdges);
};

/**
 * Sanity check: for orthogonally rotated components W'RW should be the identity.
 * Returns the largest absolute deviation across all levels (should be ~1e-10).
 * A large value means the levels are not true component loadings of R.
 */
export const maxScoreCovarianceError = (levels, R) =>
  Math.max(
    ...levels.map((level) => {
      const W = calcScoreWeights(level);
      const C = calcScoreCorrelations(W, W, R);
      return Math.max(
        ...C.map((row, i) => Math.max(...row.map((v, j) => Math.abs(v - (i === j ? 1 : 0)))))
      );
    })
  );
