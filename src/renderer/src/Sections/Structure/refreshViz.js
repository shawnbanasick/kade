import structureState from '../GlobalState/structureState';
import { MarkerType } from 'reactflow';
import { getArrowLength, getEdgeColor, getEdgeStrokeWidth } from './edgeStyle';

const formatLabel = (r) => r.toFixed(2).replace('0.', '.');

const refreshViz = () => {
  const newCutoff = structureState.getState().structureCorrelationThreshold;
  const data = structureState.getState().responseArray;
  const initialEdges = [];

  // Group edges by source so we can alternate label offsets per source node
  const sourceCounters = {};

  data.forEach((item) => {
    const r = item[3];
    const absValue = Math.abs(r);

    // R keeps edges with |r| >= cutoff
    if (absValue < newCutoff) return;

    const source = item[1];

    // Track how many edges we've already added for this source
    if (sourceCounters[source] === undefined) sourceCounters[source] = 0;
    const edgeIndex = sourceCounters[source]++;

    // Alternate: even indices offset up (-12), odd indices offset down (+12)
    const labelOffset = edgeIndex % 2 === 0 ? -12 : 12;

    const color = getEdgeColor(r);
    // In userSpaceOnUse units the arrow is width / 4 px long (the marker's viewBox is 20 wide)
    const arrowSize = 4 * getArrowLength(absValue);

    initialEdges.push({
      id: item[0],
      source,
      target: item[2],
      label: formatLabel(r),
      type: 'straightWithLabel',
      interactionWidth: 20,
      labelY: labelOffset,
      data: { negative: r < 0 },
      style: {
        strokeWidth: getEdgeStrokeWidth(absValue),
        stroke: color,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: arrowSize,
        height: arrowSize,
        color,
        markerUnits: 'userSpaceOnUse',
      },
    });
  });

  structureState.setState({ initialEdges });
};

export default refreshViz;
