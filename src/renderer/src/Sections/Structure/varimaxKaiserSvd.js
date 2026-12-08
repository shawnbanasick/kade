/**
 * Varimax rotation with the same algorithm and starting point as R's
 * stats::varimax (the routine psych::pca, and so the ackwards package, uses):
 * start from the identity, then repeat an SVD-based update until the sum of
 * singular values stops growing by more than a factor of (1 + eps).
 *
 * Use this for the bass-ackwards diagram to match R. The Fortran-style pairwise
 * rotation in doVarimaxRotations can stop at a different local optimum when a
 * level has several (e.g. 6 factors on 20 Q-sorts).
 *
 * Kaiser normalisation is NOT done here: pass the standardized matrix
 * (calcStandardizedFactorMatrix) and unstandardize the result afterwards, as
 * the existing pipeline does.
 */

const DEFAULT_EPS = 1e-5; // stats::varimax default
const DEFAULT_MAX_ITER = 1000; // stats::varimax default

const transpose = (m) => m[0].map((_, j) => m.map((row) => row[j]));

const multiply = (a, b) => {
  const bT = transpose(b);
  return a.map((row) => bT.map((col) => row.reduce((sum, v, i) => sum + v * col[i], 0)));
};

const identity = (n) =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

/** One-sided Jacobi SVD of a small square matrix: A = U diag(s) V'. */
const svd = (A) => {
  const n = A.length;
  const U = A.map((row) => [...row]);
  const V = identity(n);

  for (let sweep = 0; sweep < 60; sweep++) {
    let rotated = false;
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        let alpha = 0;
        let beta = 0;
        let gamma = 0;
        for (let i = 0; i < n; i++) {
          alpha += U[i][p] * U[i][p];
          beta += U[i][q] * U[i][q];
          gamma += U[i][p] * U[i][q];
        }
        if (Math.abs(gamma) <= 1e-15 * Math.sqrt(alpha * beta)) continue;
        rotated = true;

        const zeta = (beta - alpha) / (2 * gamma);
        const t = (zeta >= 0 ? 1 : -1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = c * t;
        for (let i = 0; i < n; i++) {
          const up = U[i][p];
          const uq = U[i][q];
          U[i][p] = c * up - s * uq;
          U[i][q] = s * up + c * uq;
          const vp = V[i][p];
          const vq = V[i][q];
          V[i][p] = c * vp - s * vq;
          V[i][q] = s * vp + c * vq;
        }
      }
    }
    if (!rotated) break;
  }

  const s = Array.from({ length: n }, (_, j) =>
    Math.sqrt(U.reduce((sum, row) => sum + row[j] * row[j], 0))
  );
  const u = U.map((row) => row.map((v, j) => (s[j] > 0 ? v / s[j] : 0)));
  return { u, s, v: V };
};

/**
 * @param {number[][]} standardized - factors x sorts, Kaiser-normalised loadings
 * @param {{eps?: number, maxIter?: number}} [options]
 * @returns {number[][]} rotated matrix, factors x sorts (still standardized)
 */
export const varimaxKaiserSvd = (
  standardized,
  { eps = DEFAULT_EPS, maxIter = DEFAULT_MAX_ITER } = {}
) => {
  const x = transpose(standardized); // sorts x factors, as in stats::varimax
  const p = x.length;
  const factorCount = x[0].length;
  const xT = transpose(x);

  let T = identity(factorCount);
  let d = 0;

  for (let i = 0; i < maxIter; i++) {
    const z = multiply(x, T);
    const colSumSquares = Array.from({ length: factorCount }, (_, j) =>
      z.reduce((sum, row) => sum + row[j] * row[j], 0)
    );
    const gradient = z.map((row) => row.map((v, j) => v ** 3 - (v * colSumSquares[j]) / p));
    const { u, s, v } = svd(multiply(xT, gradient));

    T = multiply(u, transpose(v));
    const dPast = d;
    d = s.reduce((sum, value) => sum + value, 0);
    if (d < dPast * (1 + eps)) break;
  }

  return transpose(multiply(x, T));
};

export default varimaxKaiserSvd;
