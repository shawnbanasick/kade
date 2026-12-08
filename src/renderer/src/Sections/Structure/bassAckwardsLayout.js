/**
 * Left-to-right ordering of the factors in each level of a bass-ackwards
 * diagram. This is for drawing only: factor ids keep their variance-order
 * numbering, and the returned order says where to place each node.
 *
 * Method: each factor is placed under its primary parent (the factor in the
 * level above with the largest |r|), so sibling groups follow the parent order.
 * Going from the top level downward, the order of siblings within each group is
 * chosen to minimise the weighted number of crossing edges (edges with
 * |r| >= cut) between that level and the one above.
 *
 * This reproduces the layout of R's ackwards::autoplot for the levels I could
 * compare, but not necessarily every level (see the notes on beamWidth and cut).
 */

const DEFAULT_CUT = 0.2;
const DEFAULT_BEAM_WIDTH = 1;
const MAX_GROUP_SIZE_TO_PERMUTE = 5;

const permutations = (items) => {
  if (items.length <= 1) return [items];
  return items.flatMap((item, i) =>
    permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])
  );
};

/** All ways to arrange each group internally, concatenated in group order. */
const groupArrangements = (groups) =>
  groups.reduce(
    (partials, group) => {
      const options = group.length <= MAX_GROUP_SIZE_TO_PERMUTE ? permutations(group) : [group];
      return partials.flatMap((partial) => options.map((option) => [...partial, ...option]));
    },
    [[]]
  );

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

/** Weighted count of crossing edges between two adjacent levels. */
const crossingScore = (drawnEdges, parentPos, childPos) => {
  let score = 0;
  for (let a = 0; a < drawnEdges.length; a++) {
    for (let b = a + 1; b < drawnEdges.length; b++) {
      const [pa, ca, wa] = drawnEdges[a];
      const [pb, cb, wb] = drawnEdges[b];
      if ((parentPos[pa] - parentPos[pb]) * (childPos[ca] - childPos[cb]) < 0) {
        score += wa * wb;
      }
    }
  }
  return score;
};

/**
 * @param {number[][][]} edgeMatrices - edgeMatrices[j] is (factors at level j) x (factors at level j+1),
 *   e.g. the output of calcAlignedScoreEdges.
 * @param {{cut?: number, beamWidth?: number}} [options]
 *   cut: |r| threshold for edges that count when counting crossings (default 0.2).
 *   beamWidth: number of candidate layouts kept per level. 1 (default) optimises one level
 *     at a time from the top, which is what R's plot appears to do. Larger values search for
 *     the layout with the fewest crossings over the whole diagram, which can rearrange upper
 *     levels for the benefit of lower ones and so look different from R.
 * @returns {number[][]} orders[level] lists 0-based factor indices from left to right.
 *   Level 1 is always [0].
 */
export const calcLayoutOrder = (
  edgeMatrices,
  { cut = DEFAULT_CUT, beamWidth = DEFAULT_BEAM_WIDTH } = {}
) => {
  let states = [{ orders: [[0]], cost: 0 }];

  edgeMatrices.forEach((edges) => {
    const childCount = edges[0].length;
    const primaries = Array.from({ length: childCount }, (_, c) => primaryParent(edges, c));

    const drawnEdges = [];
    edges.forEach((row, i) =>
      row.forEach((r, c) => {
        if (Math.abs(r) >= cut) drawnEdges.push([i, c, Math.abs(r)]);
      })
    );

    // best path to each distinct order of this level (future cost depends only on that order)
    const best = new Map();

    states.forEach((state) => {
      const parentOrder = state.orders[state.orders.length - 1];
      const parentPos = positionsFromOrder(parentOrder);

      const groups = parentOrder.map(() => []);
      for (let c = 0; c < childCount; c++) groups[parentPos[primaries[c]]].push(c);
      groups.forEach((group) =>
        group.sort((a, b) => Math.abs(edges[primaries[b]][b]) - Math.abs(edges[primaries[a]][a]))
      );

      groupArrangements(groups).forEach((childOrder) => {
        const cost =
          state.cost + crossingScore(drawnEdges, parentPos, positionsFromOrder(childOrder));
        const key = childOrder.join(',');
        const existing = best.get(key);
        if (!existing || cost < existing.cost - 1e-12) {
          best.set(key, { orders: [...state.orders, childOrder], cost });
        }
      });
    });

    states = [...best.values()].sort((a, b) => a.cost - b.cost).slice(0, beamWidth);
  });

  return states[0].orders;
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
