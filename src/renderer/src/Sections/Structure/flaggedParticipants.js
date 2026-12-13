/**
 * Which participants (Q-sorts) are autoflagged on which factor, per level.
 *
 * Index convention: flaggedByFactor[level - 1][factor - 1] (level and factor are the
 * numbers in the node id "level-factor"). Level 1 is the first unrotated component.
 * Each entry lists { sort, loading } for the flagged sorts, strongest first;
 * `sort` is the 0-based sort index and `loading` keeps its sign.
 */

/**
 * @param {number[][][]} loadingLevels - for levels 1..N: sorts x factors loadings
 *   (level 1 is the first unrotated component as a sorts x 1 matrix)
 * @param {boolean[][][]} flagLevels - for the same levels: sorts x factors flags
 *   (the result of forceCalcSigCriterionValues, one row of booleans per sort)
 * @returns {{sort: number, loading: number}[][][]}
 */
export const buildFlaggedByFactor = (loadingLevels, flagLevels) => {
  return loadingLevels.map((loadings, i) => {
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
};

/**
 * Direct autoflag rule for a single factor, for use only if the regular autoflag
 * functions cannot take a one-column matrix. With one factor the "squared loading
 * exceeds half the communality" test is always satisfied, so a sort is flagged
 * exactly when its loading is significant.
 *
 * @param {number[][]} loadings - sorts x 1
 * @param {number} significanceLevel - the |loading| threshold used for the other levels
 * @returns {boolean[][]} sorts x 1
 */
export const flagSingleFactor = (loadings, significanceLevel) =>
  loadings.map(([loading]) => [Math.abs(loading) >= significanceLevel]);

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

const ID_WIDTH = 8;
const UNFLAGGED_FACTOR = 99;
const UNFLAGGED_LABEL = 'Unique Sort';

const round4 = (value) => Number(value.toFixed(4));

/**
 * One list per factor solution; each list has one [factor, participant, loading]
 * entry per Q-sort:
 *   flagged:    ["factor3", "P22     ", 0.6389]
 *   not flagged: [99, "P26     ", "Unique Sort"]
 * Loadings keep their sign and are rounded to 4 decimals; ids are padded to 8 characters.
 *
 * Order within a solution: sorts are grouped under the factor they belong to (the factor
 * they are flagged on, or, if unflagged, the factor with their highest absolute loading),
 * groups run factor 1, 2, 3 ..., and within a group the sorts go from the highest to the
 * lowest absolute loading. This is inferred from a sample, so change `compareEntries` if
 * a different order is wanted.
 *
 * @param {number[][][]} loadingLevels - for levels 1..N: sorts x factors loadings
 * @param {boolean[][][]} flagLevels - for the same levels: sorts x factors flags
 * @param {(sortIndex: number) => string} getId - participant id for a 0-based sort index
 * @returns {([string, string, number] | [number, string, string])[][]}
 *   result[level - 1] is the list for the solution with `level` factors
 */
export const buildSortAssignments = (loadingLevels, flagLevels, getId) =>
  loadingLevels.map((loadings, levelIdx) => {
    const flags = flagLevels[levelIdx];

    const entries = loadings.map((row, sort) => {
      const flaggedFactors = row.map((_, f) => f).filter((f) => flags[sort][f] === true);
      const byStrength = (a, b) => Math.abs(row[b]) - Math.abs(row[a]);
      const flaggedFactor = flaggedFactors.sort(byStrength)[0];
      const strongestFactor = row.map((_, f) => f).sort(byStrength)[0];
      const factor = flaggedFactor ?? strongestFactor;
      return { sort, factor, flagged: flaggedFactor !== undefined, loading: row[factor] };
    });

    const compareEntries = (a, b) =>
      a.factor - b.factor || Math.abs(b.loading) - Math.abs(a.loading) || a.sort - b.sort;

    return entries.sort(compareEntries).map(({ sort, factor, flagged, loading }) => {
      const id = String(getId(sort)).padEnd(ID_WIDTH, ' ');
      return flagged
        ? [`factor${factor + 1}`, id, round4(loading)]
        : [UNFLAGGED_FACTOR, id, UNFLAGGED_LABEL];
    });
  });
