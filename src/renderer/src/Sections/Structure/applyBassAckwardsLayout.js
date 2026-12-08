import { calcNodeCenters } from './calcNodeCenters';

const DEFAULT_WIDTH = 60;
const LABEL_WIDTH = 110;
const LABEL_GAP = 40;

const defaultLevelLabel = (n) => (n === 1 ? '1 factor' : `${n} factors`);

const parseId = (id) => {
  const match = /^(\d+)-(\d+)$/.exec(String(id));
  return match ? { level: Number(match[1]) - 1, factor: Number(match[2]) - 1 } : null;
};

/**
 * Re-positions the diagram's nodes (x only) to mimic R's ackwards plot and
 * creates the "n factors" labels down the left side. Node ids must look like
 * "<level>-<factor>" (1-based), as the edge source/target ids do.
 *
 * Returns { nodes, labelNodes }. If the layout data is missing or does not
 * describe exactly these nodes, the nodes are returned unchanged with no labels.
 *
 * @param {object[]} nodes - React Flow nodes from getNodes
 * @param {object} options
 * @param {number[][]} options.layoutOrder - from the worker (7th element)
 * @param {number[][][]} options.layoutAnchors - from the worker (8th element)
 * @param {object} options.widthObj - node widths keyed width<level><factor>
 * @param {number} options.horizontalSpacing - minimum gap between neighbouring boxes
 * @param {(n: number) => string} [options.levelLabelText]
 */
export const applyBassAckwardsLayout = (
  nodes,
  { layoutOrder, layoutAnchors, widthObj, horizontalSpacing, levelLabelText = defaultLevelLabel }
) => {
  const unchanged = { nodes, labelNodes: [] };
  if (!layoutOrder?.length || !layoutAnchors?.length) return unchanged;

  const parsed = nodes.map((node) => parseId(node.id));
  if (parsed.some((p) => p === null)) return unchanged;

  const nodeTotal = layoutOrder.reduce((sum, levelOrder) => sum + levelOrder.length, 0);
  const matchesLayout =
    nodes.length === nodeTotal &&
    layoutAnchors.length === layoutOrder.length - 1 &&
    parsed.every(
      ({ level, factor }) => level < layoutOrder.length && layoutOrder[level].includes(factor)
    );
  if (!matchesLayout) return unchanged;

  const widthOf = (level, factor) => widthObj?.[`width${level + 1}${factor + 1}`] ?? DEFAULT_WIDTH;
  const centers = calcNodeCenters(layoutOrder, layoutAnchors, widthOf, horizontalSpacing ?? 0);

  const positioned = nodes.map((node, i) => {
    const { level, factor } = parsed[i];
    return {
      ...node,
      position: { x: centers[level][factor] - widthOf(level, factor) / 2, y: node.position.y },
    };
  });

  const leftEdge = Math.min(...positioned.map((node) => node.position.x));
  const rowY = [];
  positioned.forEach((node, i) => {
    const { level } = parsed[i];
    if (rowY[level] === undefined) rowY[level] = node.position.y;
  });

  const labelNodes = rowY.map((y, level) => ({
    id: `level-label-${level + 1}`,
    type: 'levelLabel',
    position: { x: leftEdge - LABEL_WIDTH - LABEL_GAP, y },
    data: { label: levelLabelText(level + 1) },
    draggable: false,
    selectable: false,
    connectable: false,
    focusable: false,
  }));

  return { nodes: positioned, labelNodes };
};
