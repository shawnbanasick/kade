const column = (m, j) => m.map((row) => row[j]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/**
 * @param {number[][][]} hierLevels - hierarchy loadings, level x sorts x factors
 * @param {number[][][]} kadeLevels - factor-worker loadings, same shape
 * @returns {Object} { "3-2": "3-1", ... } hierarchy node id -> factor-worker id
 */
export const buildNodeToDataId = (hierLevels, kadeLevels) => {
  const table = {};
  hierLevels.forEach((hier, l) => {
    const kade = kadeLevels[l];
    const n = hier[0].length;
    const pairs = [];
    for (let h = 0; h < n; h++) {
      const a = column(hier, h);
      for (let k = 0; k < n; k++) {
        const b = column(kade, k);
        const score = Math.abs(dot(a, b)) / (Math.sqrt(dot(a, a) * dot(b, b)) || 1);
        pairs.push({ h, k, score });
      }
    }
    // greedy one-to-one assignment, best matches first
    pairs.sort((x, y) => y.score - x.score);
    const usedH = new Set();
    const usedK = new Set();
    pairs.forEach(({ h, k }) => {
      if (usedH.has(h) || usedK.has(k)) return;
      usedH.add(h);
      usedK.add(k);
      table[`${l + 1}-${h + 1}`] = `${l + 1}-${k + 1}`;
    });
  });
  return table;
};
