/**
 * Factor arrays (statement z-scores and Q-sort positions) for every factor of every level.
 *
 * @param {number[][]} levelLoadings   sorts x factors loadings for one level
 * @param {boolean[][]} levelFlags     sorts x factors flags for one level
 * @param {number[][]} sorts           sorts x statements raw scores (the original Q-sorts)
 * @param {number[]} distribution      the forced distribution values (any one sort's scores)
 * @returns {({z:number[], score:number[], rank:number[], nFlagged:number}|null)[]} one entry per factor
 */
export const calcLevelFactorArrays = (levelLoadings, levelFlags, sorts, distribution) => {
  const factorCount = levelLoadings[0].length;
  const statementCount = sorts[0].length;
  const ascDistribution = [...distribution].sort((a, b) => a - b);

  return Array.from({ length: factorCount }, (_, f) => {
    const flaggedSorts = levelFlags.map((row, i) => (row[f] ? i : -1)).filter((i) => i !== -1);

    if (flaggedSorts.length === 0) return null; // no defining sorts, no factor array

    // weights: w = f / (1 - f^2); the clamp avoids division by ~0 for loadings near 1
    const weights = flaggedSorts.map((i) => {
      const l = Math.max(-0.99, Math.min(0.99, levelLoadings[i][f]));
      return l / (1 - l * l);
    });

    const raw = new Array(statementCount).fill(0);
    flaggedSorts.forEach((sortIdx, k) => {
      for (let s = 0; s < statementCount; s++) raw[s] += weights[k] * sorts[sortIdx][s];
    });

    const mean = raw.reduce((a, b) => a + b, 0) / statementCount;
    const sd = Math.sqrt(raw.reduce((a, b) => a + (b - mean) ** 2, 0) / (statementCount - 1)) || 1;
    const z = raw.map((v) => (v - mean) / sd);

    // lowest z gets the lowest slot of the distribution, and so on up
    const byZAsc = z.map((value, s) => [value, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const score = new Array(statementCount);
    const rank = new Array(statementCount); // 1 = most agree
    byZAsc.forEach(([, s], pos) => {
      score[s] = ascDistribution[pos];
      rank[s] = statementCount - pos;
    });

    return { z, score, rank, nFlagged: flaggedSorts.length };
  });
};
