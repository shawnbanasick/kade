import {
  POSITIVE_COLOR,
  NEGATIVE_COLOR,
  BW_COLOR,
  getEdgeStrokeWidth,
  getEdgeDash,
} from './edgeStyle';

/**
 * Converts ReactFlow graph data to Draw.io (.drawio) XML format
 * Draw.io uses mxGraph XML with embedded compressed/encoded data
 */

// Escapes characters that aren't allowed to appear literally inside an XML
// attribute value. Without this, a label containing '<', '>', '&', or '"'
// (e.g. "Negative (r < 0)") produces invalid XML that draw.io will refuse
// to open ("not a diagram file").
const escapeXml = (str) => {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

// Builds the legend as native, editable mxCells (a background rectangle,
// a title text cell, and one line+label pair per legend item) instead of
// an embedded image, so it always renders and can be moved/edited in draw.io.
const buildLegendCells = (legendX, legendY, startCellId, colorMode = 'color') => {
  const bw = colorMode === 'bw';

  // Same geometry as EdgeLegend.jsx
  const lineLength = 34;
  const rowHeight = 20;
  const paddingX = 12;
  const titleHeight = 24;
  const sectionGap = 12;
  const width = 130;

  const widthItems = [0.4, 0.6, 0.8, 1.0].map((r) => ({
    label: r.toFixed(1),
    strokeWidth: getEdgeStrokeWidth(r),
    color: BW_COLOR,
    negative: false,
  }));
  const directionItems = [
    {
      label: 'Positive',
      strokeWidth: getEdgeStrokeWidth(0.6),
      color: bw ? BW_COLOR : POSITIVE_COLOR,
      negative: false,
    },
    {
      label: 'Negative',
      strokeWidth: getEdgeStrokeWidth(0.6),
      color: bw ? BW_COLOR : NEGATIVE_COLOR,
      negative: true,
    },
  ];

  const firstTitleY = 10;
  const firstRowsY = firstTitleY + titleHeight;
  const secondTitleY = firstRowsY + widthItems.length * rowHeight + sectionGap;
  const secondRowsY = secondTitleY + titleHeight;
  const height = secondRowsY + directionItems.length * rowHeight + 6;

  let id = startCellId;
  const cells = [];

  cells.push(`<mxCell id="${id++}" value="" style="rounded=1;arcSize=4;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#cccccc;" vertex="1" parent="1">
          <mxGeometry x="${legendX}" y="${legendY}" width="${width}" height="${height}" as="geometry"/>
        </mxCell>`);

  const addTitle = (text, y) => {
    cells.push(`<mxCell id="${id++}" value="${escapeXml(text)}" style="text;html=1;align=left;verticalAlign=top;fontSize=11;fontColor=#000000;fontFamily=Arial;spacing=0;" vertex="1" parent="1">
          <mxGeometry x="${legendX + paddingX}" y="${legendY + y}" width="${width - paddingX * 2}" height="16" as="geometry"/>
        </mxCell>`);
  };

  const addRows = (items, startY) => {
    items.forEach((item, i) => {
      const rowY = legendY + startY + i * rowHeight + rowHeight / 2;
      const x1 = legendX + paddingX;
      const x2 = x1 + lineLength;

      const dash = getEdgeDash(item.strokeWidth, item.negative, colorMode).strokeDasharray;
      const dashStyle = dash ? `dashed=1;fixDash=1;dashPattern=${dash};` : 'dashed=0;';

      cells.push(`<mxCell id="${id++}" value="" style="html=1;endArrow=block;endFill=1;endSize=4;strokeWidth=${item.strokeWidth};${dashStyle}strokeColor=${item.color};" edge="1" parent="1">
          <mxGeometry relative="1" as="geometry">
            <mxPoint x="${x1}" y="${rowY}" as="sourcePoint"/>
            <mxPoint x="${x2}" y="${rowY}" as="targetPoint"/>
          </mxGeometry>
        </mxCell>`);

      cells.push(`<mxCell id="${id++}" value="${escapeXml(item.label)}" style="text;html=1;align=left;verticalAlign=middle;fontSize=10;fontColor=#333333;fontFamily=Arial;spacing=0;" vertex="1" parent="1">
          <mxGeometry x="${x2 + 10}" y="${rowY - 8}" width="70" height="16" as="geometry"/>
        </mxCell>`);
    });
  };

  addTitle('|r|', firstTitleY);
  addRows(widthItems, firstRowsY);
  addTitle('Direction', secondTitleY);
  addRows(directionItems, secondRowsY);

  return { cells, width, height, nextCellId: id };
};

const exportToDrawio = (nodes, edges, options = {}) => {
  const { includeLegend = true, colorMode = 'color' } = options;

  // Draw.io stores coordinates differently - need to scale and offset
  const scale = 1;
  const offsetX = 50;
  const offsetY = 50;

  // Build mxGraph cells - nodes become mxCell rectangles, edges become connectors
  let cellId = 2; // 0 and 1 are reserved for root and default parent

  const nodeCells = nodes.map((node) => {
    const id = cellId++;
    const x = node.position.x * scale + offsetX;
    const y = node.position.y * scale + offsetY;
    const width = node.style?.width || 100;
    const height = node.style?.height || 40;

    return `<mxCell id="${id}" value="${escapeXml(node.data.label)}" style="rounded=0;whiteSpace=wrap;html=1;fontFamily=Arial;" vertex="1" parent="1">
          <mxGeometry x="${x}" y="${y}" width="${width}" height="${height}" as="geometry"/>
        </mxCell>`;
  });

  // Create a lookup from node id to mxCell id
  const nodeIdToMxId = {};
  nodes.forEach((node, idx) => {
    nodeIdToMxId[node.id] = idx + 2; // cellId starts at 2
  });

  const edgeCells = edges.map((edge) => {
    const id = cellId++;
    const sourceId = nodeIdToMxId[edge.source];
    const targetId = nodeIdToMxId[edge.target];

    const strokeWidth = edge.style?.strokeWidth ?? 1;
    const strokeColor = edge.style?.stroke || BW_COLOR;
    const dash = edge.style?.strokeDasharray;
    const dashStyle = dash ? `dashed=1;fixDash=1;dashPattern=${dash};` : 'dashed=0;';

    const style = `rounded=0;html=1;strokeWidth=${strokeWidth};strokeColor=${strokeColor};${dashStyle}endArrow=block;endFill=1;fontFamily=Arial;`;

    return `<mxCell id="${id}" value="${escapeXml(edge.label || '')}" style="${style}" edge="1" parent="1" source="${sourceId}" target="${targetId}">
          <mxGeometry relative="1" as="geometry"/>
        </mxCell>`;
  });

  // Optionally build the legend as native, editable mxCells, positioned
  // just to the right of the rightmost node.
  let legendCells = [];
  if (includeLegend && nodes.length > 0) {
    const maxX = Math.max(
      ...nodes.map((node) => node.position.x * scale + offsetX + (node.style?.width || 100))
    );

    const legendX = maxX + 40;
    const legendY = offsetY;

    const result = buildLegendCells(legendX, legendY, cellId, colorMode);
    legendCells = result.cells;
    cellId = result.nextCellId;
  }

  // Construct the full Draw.io XML structure
  const mxGraphModel = `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="app.diagrams.net" modified="${new Date().toISOString()}" agent="ReactFlow Export" version="21.6.5" etag="export" type="device">
  <diagram name="Structure Model" id="structure-model">
    <mxGraphModel dx="1422" dy="794" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="2000" pageHeight="2000" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        ${nodeCells.join('\n        ')}
        ${edgeCells.join('\n        ')}
        ${legendCells.join('\n        ')}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>`;

  return mxGraphModel;
};

export default exportToDrawio;
