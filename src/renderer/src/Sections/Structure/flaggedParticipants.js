/**
 * Which participants (Q-sorts) are autoflagged on which factor, per level.
 *
 * Index convention: flaggedByFactor[level - 1][factor] (both 0-based after the
 * level offset). Level 1 is not evaluated, so flaggedByFactor[0] is null.
 * Each entry lists { sort, loading } for the flagged sorts, strongest first;
 * `sort` is the 0-based sort index and `loading` keeps its sign.
 */

/**
 * @param {number[][][]} rotatedLevels - for levels 2..N: sorts x factors rotated loadings
 * @param {boolean[][][]} flagLevels - for the same levels: sorts x factors flags
 *   (the result of forceCalcSigCriterionValues, one row of booleans per sort)
 * @returns {({sort: number, loading: number}[][] | null)[]}
 */
export const buildFlaggedByFactor = (rotatedLevels, flagLevels) => {
  const levels = rotatedLevels.map((loadings, i) => {
    const flags = flagLevels[i];
    const factorCount = loadings[0].length;
    return Array.from({ length: factorCount }, (_, factor) =>
      loadings
        .map((row, sort) => ({ sort, loading: row[factor], flagged: flags[sort][factor] === true }))
        .filter((entry) => entry.flagged)
        .map(({ sort, loading }) => ({ sort, loading }))
        .sort((a, b) => Math.abs(b.loading) - Math.abs(a.loading))
    );
  });
  return [null, ...levels];
};

const csvField = (value) => {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/**
 * Long-format CSV: one row per flagged participant per factor.
 * Starts with a UTF-8 BOM so Excel reads non-Latin names correctly.
 *
 * @param {ReturnType<typeof buildFlaggedByFactor>} flaggedByFactor
 * @param {(sortIndex: number) => string} getName - participant name for a 0-based sort index
 */
export const flaggedToCsv = (flaggedByFactor, getName) => {
  const rows = [
    ['factors_in_solution', 'factor', 'factor_id', 'participant', 'sort_number', 'loading'],
  ];
  flaggedByFactor.forEach((level, levelIdx) => {
    if (!level) return;
    const factorsInSolution = levelIdx + 1;
    level.forEach((flagged, factor) => {
      flagged.forEach(({ sort, loading }) => {
        rows.push([
          factorsInSolution,
          factor + 1,
          `${factorsInSolution}-${factor + 1}`,
          getName(sort),
          sort + 1,
          loading.toFixed(4),
        ]);
      });
    });
  });
  return `\uFEFF${rows.map((row) => row.map(csvField).join(',')).join('\r\n')}\r\n`;
};
