import registerPromiseWorker from 'promise-worker/register';
import getSvd from '../Factors/PcaLogic/svd';
import { calcAlignedScoreEdges } from './bassAckwardsEdges';
import { calcLayoutAnchors, calcLayoutOrder } from './bassAckwardsLayout';
import {
  buildFlaggedByFactor,
  buildSortAssignments,
  flagSingleFactor,
} from './flaggedParticipants';
import sortEigenValues from '../Factors/PcaLogic/sortEigenValues';
import calcEigenVectors from '../Factors/PcaLogic/calcEigenVectors';
import calcEigenCumulPercentArray from '../Factors/PcaLogic/calcEigenCumulPercentArray';
import transposeMatrix from '../../Utils/transposeMatrix';
import inflectPrincipalComponents from '../Factors/PcaLogic/inflectPrincipalComponents';
import calcSumSquares from '../Rotation/varimaxLogic/2calcSumSquares';
import calcStandardizedFactorMatrix from '../Rotation/varimaxLogic/2calcStandardizedFactorMatrix';
import doVarimaxRotations from '../Rotation/varimaxLogic/2doVarimaxRotations';
import unStandardize from '../Rotation/varimaxLogic/3_unStandardize';
import { varimaxKaiserSvd } from './varimaxKaiserSvd';
import evenRound from '../../Utils/evenRound';
import calcCommunalities from '../Correlations/ForceDirectedGraph/calcCommunalities';
import forceCalcSigCriterionValues from '../Correlations/ForceDirectedGraph/forceCalcSigCriteriaValues';
import getPercentVarianceArray from './getPercentVarianceArray';
import { calcLevelFactorArrays } from './factorArrays';

const MAX_FACTORS = 8;

// false (default): the Fortran-style pairwise rotation used by the main varimax analysis, so the
// diagram and the autoflagging agree with it. true: rotate like R's stats::varimax instead, for
// checking against R's ackwards (it can reach a different local optimum at some levels).
const USE_R_VARIMAX = false;

/**
 * For each level, finds (per sort) the 1-indexed factor with the highest
 * absolute loading. A flat array is a single factor, so every index is 1.
 */
const findHighestLoadingPcaFactorIndex = (dataSet) =>
  dataSet.map((group) => {
    if (!Array.isArray(group[0])) {
      return new Array(group.length).fill(1);
    }

    const rowCount = group.length;
    const colCount = group[0].length;
    const winningIndices = new Array(colCount).fill(1);
    const maxAbsValues = new Array(colCount).fill(-Infinity);

    for (let col = 0; col < colCount; col++) {
      for (let row = 0; row < rowCount; row++) {
        const currentAbsValue = Math.abs(group[row][col]);
        if (currentAbsValue > maxAbsValues[col]) {
          maxAbsValues[col] = currentAbsValue;
          winningIndices[col] = row + 1;
        }
      }
    }

    return winningIndices;
  });

/**
 * Orders the factors of a rotated solution by variance explained (largest first),
 * as R's psych::principal (and so ackwards) does after rotation.
 *
 * @param {number[][]} rotated - sorts x factors
 * @returns {number[][]} same shape, columns reordered
 */
const sortFactorsByVariance = (rotated) => {
  const factorCount = rotated[0].length;
  const sumSquares = Array.from({ length: factorCount }, (_, j) =>
    rotated.reduce((sum, row) => sum + row[j] * row[j], 0)
  );
  const order = sumSquares.map((_, j) => j).sort((a, b) => sumSquares[b] - sumSquares[a]);
  return rotated.map((row) => order.map((j) => row[j]));
};

registerPromiseWorker(function (array) {
  // array contents are stringified
  // [X, numberofPrincipalComps, totalStatements, forcedAll, forcedPos, forcedNeg]
  // participantIds (optional 7th element): one id string per Q-sort, in the same order as X
  const [
    X,
    numberofPrincipalComps,
    totalStatements,
    forcedAll,
    forcedPos,
    forcedNeg,
    participantIds,
    rawSorts,
  ] = JSON.parse(array);

  const rotationResultsArray = [];
  const autoflagDataArray = [];
  const edgeArray = [];
  const explainedVarianceArrays = [];

  const m = X.length;
  const numberOfSorts = m;
  const svdResults = getSvd(X);

  // calculate svd from correlations
  const eigens = svdResults.S;
  const svd = svdResults.U;
  const eigenValuesSorted = sortEigenValues(eigens);
  const eigenCumulPercentArray = calcEigenCumulPercentArray([...eigenValuesSorted], m);
  const eigenValuesAsPercents = eigenCumulPercentArray[0];

  explainedVarianceArrays.push([eigenValuesAsPercents[0]]);

  const doEigenVecsCalcs = calcEigenVectors(
    numberOfSorts,
    numberofPrincipalComps,
    eigenValuesSorted,
    svd
  );

  let eigenVecs = doEigenVecsCalcs[0];
  const inflectionArray = doEigenVecsCalcs[1];
  eigenVecs = inflectPrincipalComponents(eigenVecs, inflectionArray);

  // transpose to unrotated principal components
  const unrotatedComponents = transposeMatrix(eigenVecs);

  // factor counts to rotate: 2..N, where N is at most MAX_FACTORS
  // (also handles fewer than 8 participants)
  const maxFactors = Math.min(numberofPrincipalComps, MAX_FACTORS);
  const iterationArray = Array.from({ length: Math.max(maxFactors - 1, 0) }, (_, i) => i + 2);

  for (const factorCount of iterationArray) {
    const tempUnrotatedComponents = unrotatedComponents.slice(0, factorCount);
    const sumSquares = calcSumSquares(tempUnrotatedComponents);
    const standardizedFactorMatrix = calcStandardizedFactorMatrix(
      sumSquares,
      tempUnrotatedComponents
    );

    // order factors by variance explained so numbering is stable and matches R
    const rotatedResults = sortFactorsByVariance(
      USE_R_VARIMAX
        ? unStandardize(varimaxKaiserSvd(standardizedFactorMatrix), sumSquares)
        : doVarimaxRotations(standardizedFactorMatrix, sumSquares)
    );
    autoflagDataArray.push([...rotatedResults]);

    const transposedRotatedResults = transposeMatrix(rotatedResults);

    const levelVarianceArray = getPercentVarianceArray(
      [...transposedRotatedResults],
      numberOfSorts
    );
    explainedVarianceArrays.push(levelVarianceArray);
    rotationResultsArray.push([...transposedRotatedResults]);
  }

  // bring in the FUPC values
  rotationResultsArray.unshift([...unrotatedComponents[0]]);

  const factorIndices = findHighestLoadingPcaFactorIndex(rotationResultsArray);
  // console.log('factorIndices', JSON.stringify(factorIndices));

  // create the edge source array
  // level 1 is a single flat factor, so wrap it to match the other levels (factors x sorts)
  const levels = rotationResultsArray.map((level, idx) => (idx === 0 ? [level] : level));

  // Waller (2007) factor-score correlations between adjacent levels, with
  // primary-parent sign alignment (as in the R package `ackwards`).
  // X is the sorts x sorts correlation matrix the components were extracted from.
  const alignedEdges = calcAlignedScoreEdges(levels, X);

  // left-to-right drawing order for each level (0-based factor indices; ids are unchanged)
  const layoutOrder = calcLayoutOrder(alignedEdges);
  // which next-level factors each factor is centred over (for node x positions)
  const layoutAnchors = calcLayoutAnchors(alignedEdges);

  alignedEdges.forEach((edgeMatrix, j) => {
    edgeMatrix.forEach((row, k) => {
      row.forEach((correl, n) => {
        edgeArray.push([
          `${j + 1}/${k + 1}-${j + 2}/${n + 1}`,
          `${j + 1}-${k + 1}`,
          `${j + 2}-${n + 1}`,
          evenRound(correl, 4), // keep precision so the cutoff compares exact-ish values
        ]);
      });
    });
  });

  // BEGIN AUTOFLAG
  const significanceLevel = evenRound(1.96 * (1 / Math.sqrt(totalStatements)), 5);

  // Level 1 is the first unrotated principal component, as a sorts x 1 matrix, so it goes
  // through exactly the same autoflag functions as the rotated levels.
  const firstComponentLoadings = unrotatedComponents[0].map((loading) => [loading]);
  const flagInputs = [firstComponentLoadings, ...autoflagDataArray];

  // console.log('flagInputs', JSON.stringify(flagInputs));

  // for each level: a true/false row per sort for each factor
  const autoflagResultsArray = flagInputs.map((levelData, levelIdx) => {
    try {
      const communalityResults = calcCommunalities(levelData);
      return forceCalcSigCriterionValues('flag', communalityResults[2], significanceLevel);
    } catch (error) {
      // only level 1 has a single column; if the regular functions cannot take that,
      // apply the equivalent single-factor rule instead
      if (levelIdx !== 0) throw error;
      console.warn('Autoflag for level 1 used the direct single-factor rule:', error);
      return flagSingleFactor(levelData, significanceLevel);
    }
  });
  // END AUTOFLAG

  // factorArrays[levelIdx][factorIdx] -> { z, score, rank, nFlagged } | null
  const factorArrays = rawSorts
    ? flagInputs.map((levelLoadings, levelIdx) =>
        calcLevelFactorArrays(
          levelLoadings,
          autoflagResultsArray[levelIdx],
          rawSorts,
          rawSorts[0]
        ).map((fa, f) => (fa ? { ...fa, id: `${levelIdx + 1}-${f + 1}` } : null))
      )
    : null;
  // console.log('factorArrays', JSON.stringify(factorArrays));

  // which participants are flagged on which factor at each level (for the diagram's click panel / CSV)
  const flaggedByFactor = buildFlaggedByFactor(flagInputs, autoflagResultsArray);

  // per factor solution: [factor, participant id, loading] for every Q-sort (99 = not flagged)
  const getParticipantId = (sortIndex) =>
    participantIds?.[sortIndex] ?? `P${String(sortIndex + 1).padStart(2, '0')}`;
  const sortAssignments = buildSortAssignments(flagInputs, autoflagResultsArray, getParticipantId);

  // one entry per sort: flagged-on-any-factor for level 1, then for each further level
  const flagsBySort = transposeMatrix(
    autoflagResultsArray.map((level) => level.map((item) => item.includes(true)))
  );

  const factorIndicator = transposeMatrix([...factorIndices]);

  // NOTE: pos, neg and all currently receive identical flags (as in the original code)
  [forcedNeg, forcedAll, forcedPos].forEach((group) => {
    group.forEach((item, index) => {
      item.pc = factorIndicator[index];
      item.flag = flagsBySort[index] ? [...flagsBySort[index]] : [false];
    });
  });

  return [
    edgeArray,
    factorIndices,
    forcedPos,
    forcedNeg,
    forcedAll,
    explainedVarianceArrays,
    layoutOrder,
    layoutAnchors,
    flaggedByFactor,
    sortAssignments,
    factorArrays, // null if rawSorts was not provided
  ];
});
