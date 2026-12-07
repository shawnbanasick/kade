const CONS = 0.7071066;
const TOLERANCE = 0.00116;

/** Returns { cosP, sinP }, or null if this pair should not be rotated. */
const getRotationAngle = (T, B) => {
  let cos4t, sin4t;

  if (T < B) {
    const tan4t = Math.abs(T) / Math.abs(B);
    if (tan4t < TOLERANCE) {
      return B < 0 ? { cosP: CONS, sinP: CONS } : null;
    }
    cos4t = 1 / Math.sqrt(1 + tan4t * tan4t);
    sin4t = tan4t * cos4t;
  } else if (T === B) {
    if (T + B < TOLERANCE) return null;
    cos4t = CONS;
    sin4t = CONS;
  } else {
    const ctn4t = Math.abs(T / B);
    if (ctn4t < TOLERANCE) {
      cos4t = 0;
      sin4t = 1;
    } else {
      sin4t = 1 / Math.sqrt(1 + ctn4t * ctn4t);
      cos4t = ctn4t * sin4t;
    }
  }

  const cos2t = Math.sqrt((1 + cos4t) / 2);
  const sin2t = sin4t / (2 * cos2t);
  const cost = Math.sqrt((1 + cos2t) / 2);
  const sint = sin2t / (2 * cost);

  let cosP, sinP;
  if (B > 0) {
    cosP = cost;
    sinP = sint;
  } else {
    cosP = CONS * cost + CONS * sint;
    sinP = Math.abs(CONS * cost - CONS * sint);
  }
  if (T <= 0) sinP = -sinP;

  return { cosP, sinP };
};

const rotatePair = (a, b, { cosP, sinP }) => [
  a.map((x, i) => x * cosP + b[i] * sinP),
  b.map((y, i) => -a[i] * sinP + y * cosP),
];

const varimaxCalculations = (factorA, factorB) => {
  const n = factorA.length;
  let AA = 0,
    BB = 0,
    CC = 0,
    DD = 0;

  for (let i = 0; i < n; i++) {
    const U = (factorA[i] + factorB[i]) * (factorA[i] - factorB[i]);
    const T = 2 * factorA[i] * factorB[i];
    CC += (U + T) * (U - T);
    DD += 2 * U * T;
    AA += U;
    BB += T;
  }

  const T = DD - (2 * AA * BB) / n;
  const B = CC - (AA * AA - BB * BB) / n;

  const angle = getRotationAngle(T, B);
  return angle ? rotatePair(factorA, factorB, angle) : [factorA, factorB];
};

export default varimaxCalculations;
