import registerPromiseWorker from 'promise-worker/register';
import getSvd from '../Factors/PcaLogic/svd';
import sortEigenValues from '../Factors/PcaLogic/sortEigenValues';
import calcEigenVectors from '../Factors/PcaLogic/calcEigenVectors';
import inflectPrincipalComponents from '../Factors/PcaLogic/inflectPrincipalComponents';
import transposeMatrix from '../../Utils/transposeMatrix';
import calcSumSquares from '../Rotation/varimaxLogic/2calcSumSquares';
import calcStandardizedFactorMatrix from '../Rotation/varimaxLogic/2calcStandardizedFactorMatrix';
import doVarimaxRotations from '../Rotation/varimaxLogic/2doVarimaxRotations';
import evenRound from '../../Utils/evenRound';
import calcCommunalities from '../Correlations/ForceDirectedGraph/calcCommunalities';
import forceCalcSigCriterionValues from '../Correlations/ForceDirectedGraph/forceCalcSigCriteriaValues';
import { calcLevelFactorArrays } from './factorArrays';
import {
  buildFlaggedByFactor,
  buildSortAssignments,
  flagSingleFactor,
} from './flaggedParticipants';

const MAX_FACTORS = 8;
const copyMatrix = (m) => m.map((row) => [...row]);

registerPromiseWorker(function (array) {
  // [X, numberofPrincipalComps, totalStatements, participantIds, rawSorts, statements]
  const [X, numberofPrincipalComps, totalStatements, participantIds, rawSorts, statements] =
    JSON.parse(array);

  const numberOfSorts = X.length;

  // ---- principal components (same steps as the hierarchy worker) ----
  const svdResults = getSvd(X);
  const eigenValuesSorted = sortEigenValues(svdResults.S);
  const [rawEigenVecs, inflectionArray] = calcEigenVectors(
    numberOfSorts,
    numberofPrincipalComps,
    eigenValuesSorted,
    svdResults.U
  );
  const unrotatedComponents = transposeMatrix(
    inflectPrincipalComponents(rawEigenVecs, inflectionArray)
  );

  // ---- loadings per level: level 1 = first unrotated component, then varimax 2..N ----
  // NO sort by variance: factor numbering is whatever varimax returns.
  const maxFactors = Math.min(numberofPrincipalComps, MAX_FACTORS);
  const loadingLevels = [unrotatedComponents[0].map((l) => [l])]; // sorts x 1

  for (let factorCount = 2; factorCount <= maxFactors; factorCount++) {
    const temp = unrotatedComponents.slice(0, factorCount);
    const sumSquares = calcSumSquares(temp);
    const standardized = calcStandardizedFactorMatrix(sumSquares, temp);
    loadingLevels.push(doVarimaxRotations(standardized, sumSquares)); // sorts x factors
  }

  // ---- autoflag (on copies: calcCommunalities must not touch loadingLevels) ----
  const significanceLevel = evenRound(1.96 * (1 / Math.sqrt(totalStatements)), 5);
  const flagLevels = loadingLevels.map((levelData, levelIdx) => {
    try {
      const communalityResults = calcCommunalities(copyMatrix(levelData));
      return forceCalcSigCriterionValues('flag', communalityResults[2], significanceLevel);
    } catch (error) {
      if (levelIdx !== 0) throw error;
      return flagSingleFactor(copyMatrix(levelData), significanceLevel);
    }
  });

  // ---- flagged participants + sort assignments ----
  const getParticipantId = (i) => participantIds?.[i] ?? `P${String(i + 1).padStart(2, '0')}`;
  const flaggedByFactor = buildFlaggedByFactor(loadingLevels, flagLevels);
  const sortAssignments = buildSortAssignments(loadingLevels, flagLevels, getParticipantId);

  // ---- factor arrays -> ranked statement lists, keyed "level-factor" ----
  const statementListsById = {};
  if (rawSorts) {
    loadingLevels.forEach((levelLoadings, levelIdx) => {
      calcLevelFactorArrays(levelLoadings, flagLevels[levelIdx], rawSorts, rawSorts[0]).forEach(
        (fa, f) => {
          if (!fa) return;
          statementListsById[`${levelIdx + 1}-${f + 1}`] = statements
            .map((text, s) => ({
              number: s + 1,
              text,
              z: fa.z[s],
              score: fa.score[s],
              rank: fa.rank[s],
            }))
            .sort((a, b) => a.rank - b.rank);
        }
      );
    });
  }

  return { loadingLevels, flaggedByFactor, sortAssignments, statementListsById };
});
