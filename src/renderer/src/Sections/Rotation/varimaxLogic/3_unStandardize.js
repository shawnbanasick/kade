import evenRound from '../../../Utils/evenRound';
import transposeMatrix from '../../../Utils/transposeMatrix';

const OUTPUT_PRECISION = 5;

const unStandardize = (standardizedResults, sumSquares) => {
  const scale = sumSquares.map(Math.sqrt);

  const results = standardizedResults.map((row) => {
    const denormalized = row.map((value, p) => value * scale[p]);

    // Reflect factors with mostly negative loadings (CRIT in the Fortran)
    const crit = denormalized.reduce((sum, v) => sum + v * Math.abs(v), 0);
    const sign = crit < 0 ? -1 : 1;

    return denormalized.map((v) => evenRound(sign * v, OUTPUT_PRECISION));
  });

  return transposeMatrix(results);
};

export default unStandardize;
