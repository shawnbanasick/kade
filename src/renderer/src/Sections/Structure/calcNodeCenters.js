/**
 * Horizontal node centres for a bass-ackwards diagram laid out like R's
 * ackwards plot: the bottom level is evenly spaced, and each factor above is
 * centred over its anchor children (see calcLayoutAnchors) as closely as the
 * minimum spacing between neighbours allows.
 */

/**
 * Least-squares positions that stay as close as possible to `desired` while
 * keeping at least `separations[i]` between neighbours i and i + 1
 * (pool-adjacent-violators on offset-corrected values).
 */
const spreadOut = (desired, separations) => {
  const offsets = [0];
  for (let i = 1; i < desired.length; i++) offsets[i] = offsets[i - 1] + separations[i - 1];

  const blocks = [];
  desired.forEach((value, i) => {
    blocks.push({ sum: value - offsets[i], count: 1 });
    while (blocks.length > 1) {
      const last = blocks[blocks.length - 1];
      const prev = blocks[blocks.length - 2];
      if (prev.sum / prev.count <= last.sum / last.count) break;
      blocks.splice(blocks.length - 2, 2, {
        sum: prev.sum + last.sum,
        count: prev.count + last.count,
      });
    }
  });

  const positions = [];
  blocks.forEach((block) => {
    for (let k = 0; k < block.count; k++) positions.push(block.sum / block.count);
  });
  return positions.map((p, i) => p + offsets[i]);
};

/**
 * @param {number[][]} order - order[level] = factor indices from left to right
 * @param {number[][][]} anchors - anchors[level][factor] = child factor indices at level + 1
 * @param {(level: number, factor: number) => number} widthOf - node width (same units as the result)
 * @param {number} gap - minimum space between the edges of adjacent nodes
 * @returns {number[][]} centers[level][factor]; the leftmost bottom node has its left edge at 0
 */
export const calcNodeCenters = (order, anchors, widthOf, gap) => {
  const levelCount = order.length;
  const centers = Array.from({ length: levelCount }, () => []);

  const separation = (level, a, b) => (widthOf(level, a) + widthOf(level, b)) / 2 + gap;

  // bottom level: evenly spaced in drawing order
  const bottom = levelCount - 1;
  let x = widthOf(bottom, order[bottom][0]) / 2;
  order[bottom].forEach((factor, i) => {
    if (i > 0) x += separation(bottom, order[bottom][i - 1], factor);
    centers[bottom][factor] = x;
  });

  // each level above: centre over anchor children, then resolve overlaps
  for (let level = bottom - 1; level >= 0; level--) {
    const levelOrder = order[level];
    const desired = levelOrder.map((factor) => {
      const children = anchors[level][factor];
      return children.reduce((sum, c) => sum + centers[level + 1][c], 0) / children.length;
    });
    const separations = levelOrder
      .slice(1)
      .map((factor, i) => separation(level, levelOrder[i], factor));

    spreadOut(desired, separations).forEach((center, i) => {
      centers[level][levelOrder[i]] = center;
    });
  }

  return centers;
};
