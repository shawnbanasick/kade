/**
 * Left-to-right ordering of the factors in each level of a bass-ackwards
 * diagram, following the layout of R's ackwards::autoplot (ba_layout):
 * each factor sits under its primary parent (the factor in the level above
 * with the largest |r|), so every subtree is a contiguous block, and factors
 * that share a primary parent are ordered by the |r|-weighted barycenter of
 * ALL their parents' positions (small correlations included). That is what
 * pulls a factor toward the side its secondary parents are on.
 *
 * The result is for drawing only: factor ids keep their variance-order numbering.
 * Checked against R's plots for two datasets: all 8 levels matched on one and
 * levels 1-6 on the other (levels 7-8 differ by one pair of siblings).
 */

const DEFAULT_WEIGHT_POWER = 2;

/** Index of the parent with the largest |r| for one child (ties go to the lower index). */
const primaryParent = (edges, child) => {
  let parent = 0;
  for (let i = 1; i < edges.length; i++) {
    if (Math.abs(edges[i][child]) > Math.abs(edges[parent][child])) parent = i;
  }
  return parent;
};

const positionsFromOrder = (order) => {
  const pos = [];
  order.forEach((factor, position) => {
    pos[factor] = position;
  });
  return pos;
};

/** |r|^power-weighted mean position of all of a child's parents. */
const barycenter = (edges, child, parentPos, power) => {
  let weightSum = 0;
  let weightedPositions = 0;
  for (let i = 0; i < edges.length; i++) {
    const weight = Math.abs(edges[i][child]) ** power;
    weightSum += weight;
    weightedPositions += weight * parentPos[i];
  }
  return weightSum > 0 ? weightedPositions / weightSum : Infinity;
};

/**
 * @param {number[][][]} edgeMatrices - edgeMatrices[j] is (factors at level j) x (factors at level j+1),
 *   e.g. the output of calcAlignedScoreEdges. Pass all correlations, not only those above a cutoff.
 * @param {{weightPower?: number}} [options] - exponent applied to |r| in the barycenter (default 2).
 * @returns {number[][]} orders[level] lists 0-based factor indices from left to right.
 *   Level 1 is always [0].
 */
export const calcLayoutOrder = (edgeMatrices, { weightPower = DEFAULT_WEIGHT_POWER } = {}) => {
  const orders = [[0]];

  edgeMatrices.forEach((edges) => {
    const parentPos = positionsFromOrder(orders[orders.length - 1]);
    const childCount = edges[0].length;

    const sortKeys = Array.from({ length: childCount }, (_, child) => ({
      child,
      group: parentPos[primaryParent(edges, child)],
      key: barycenter(edges, child, parentPos, weightPower),
    }));

    sortKeys.sort((a, b) => a.group - b.group || a.key - b.key || a.child - b.child);
    orders.push(sortKeys.map(({ child }) => child));
  });

  return orders;
};

/**
 * For each factor, the next-level factors it should sit above when drawing:
 * its primary children (factors whose primary parent it is) or, if it has none,
 * its single strongest child.
 *
 * @param {number[][][]} edgeMatrices - same input as calcLayoutOrder
 * @returns {number[][][]} anchors[level][factor] = child factor indices at level + 1
 *   (one entry per level except the last)
 */
export const calcLayoutAnchors = (edgeMatrices) =>
  edgeMatrices.map((edges) => {
    const anchors = edges.map(() => []);
    for (let c = 0; c < edges[0].length; c++) anchors[primaryParent(edges, c)].push(c);

    edges.forEach((row, i) => {
      if (anchors[i].length > 0) return;
      let strongest = 0;
      row.forEach((r, c) => {
        if (Math.abs(r) > Math.abs(row[strongest])) strongest = c;
      });
      anchors[i] = [strongest];
    });

    return anchors;
  });
