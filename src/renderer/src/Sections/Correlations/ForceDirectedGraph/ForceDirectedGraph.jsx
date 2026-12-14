import { useEffect, useRef, memo, useState } from 'react';
import * as d3 from 'd3';
import d3ToPng from 'd3-svg-to-png';
import { useTranslation } from 'react-i18next';
import { ToastContainer, toast, Zoom } from 'react-toastify';
import { Lock, LockOpen } from 'lucide-react';

import coreState from '../../GlobalState/coreState';
import structureState from '../../GlobalState/structureState';
import outputState from '../../GlobalState/outputState';

import PcaScenarios from './PcaScenarios';
import ForceGraphDataSelectRadio from './ForceGraphDataSelectRadio';
import DebouncedNumberInput from './ForceGraphCorrLimitInput';
import currentDate from '../../../Utils/currentDate1';
import currentTime from '../../../Utils/currentTime1';

const PCA_IDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

const getDateTime = () => {
  const date = currentDate();
  const time = currentTime();
  return `${date}_${time}`;
};

const ForceGraph = ({
  title = '',
  subtitle = '',
  width = window.innerWidth - 170,
  height = window.innerHeight - 220,
  data = [],
  correlationThreshold = 0.5,
  // factorIndices = [],
}) => {
  const svgRef = useRef(null);
  const tooltipRef = useRef(null);
  const colorScaleRef = useRef(null);
  const simulationRef = useRef(null);
  const nodesRef = useRef([]);

  const { t } = useTranslation();

  // const [isGrayscale, setIsGrayscale] = useState(false);
  // const [forceStrength, setForceStrength] = useState(-5);
  // const [currentFactorIndex, setCurrentFactorIndex] = useState(0);
  // const currentFactorIndexRef = useRef(0);

  const showAutoFlags = structureState((state) => state.showAutoFlags);
  const updateShowAutoFlags = structureState((state) => state.updateShowAutoFlags);
  const addCorrelationGraphSavedImage = outputState((state) => state.addCorrelationGraphSavedImage);
  const projectName = coreState((state) => state.projectName);
  const forceGraphFrozen = structureState((state) => state.forceGraphFrozen);
  const freezeForceGraph = structureState((state) => state.freezeForceGraph);
  const unfreezeForceGraph = structureState((state) => state.unfreezeForceGraph);

  // const currentFactorIndex = structureState((s) => s.forceGraphFactorIndex);
  // const setCurrentFactorIndex = structureState((s) => s.setForceGraphFactorIndex);

  const isGrayscale = structureState((s) => s.forceGraphGrayscale);
  const setIsGrayscale = structureState((s) => s.setForceGraphGrayscale);
  const forceStrength = structureState((s) => s.forceGraphStrength);
  const setForceStrength = structureState((s) => s.setForceGraphStrength);
  const selectedPcaScenario = structureState((s) => s.selectedPcaScenario);
  const updateSelectedPcaScenario = structureState((s) => s.updateSelectedPcaScenario);

  // Derived from the store, so the store is the only source of truth
  const currentFactorIndex = Math.max(0, PCA_IDS.indexOf(selectedPcaScenario));
  const currentFactorIndexRef = useRef(currentFactorIndex);
  currentFactorIndexRef.current = currentFactorIndex; // always current when effects run

  // Ref is seeded from the store, so the first D3 render uses the saved scenario
  // const currentFactorIndexRef = useRef(structureState.getState().forceGraphFactorIndex);

  const completeFileName = `${projectName}-correlation_network_${getDateTime()}_(${correlationThreshold})`;

  const minCorrelation = correlationThreshold * 100;

  const notify = async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    await toast.success(<div>{t('Current image added to KADE Zip')}</div>, {
      autoClose: true,
      position: 'bottom-right',
      closeOnClick: true,
      draggable: true,
      theme: 'light',
      style: {
        background: '#fff',
        color: 'dark-gray',
        outline: '1px solid #ccc',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      },
    });
  };

  // set display NODE size
  const NODE_RADIUS = 16;

  let correlationData = data;

  const shapeGenerators = {
    1: (r) => {
      return `M ${-r},0 A ${r},${r} 0 1,0 ${r},0 A ${r},${r} 0 1,0 ${-r},0 Z`;
    },
    2: (r) => {
      const h = r * 1.73;
      return `M 0,${-h} L ${r * 1.5},${h * 0.5} L ${-r * 1.5},${h * 0.5} Z`;
    },
    3: (r) => {
      return `M 0,${-r * 1.5} L ${r * 1.5},0 L 0,${r * 1.5} L ${-r * 1.5},0 Z`;
    },
    4: (r) => {
      const points = [];
      for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        points.push(`${r * 1.2 * Math.cos(angle)},${r * 1.2 * Math.sin(angle)}`);
      }
      return `M ${points.join(' L ')} Z`;
    },
    5: (r) => {
      // Parallelogram: skewed rectangle, offset top-right bottom-left
      const w = r * 1.0;
      const h = r * 1.0;
      const skew = r * 0.6;
      return `M ${-w + skew},${-h} L ${w + skew},${-h} L ${w - skew},${h} L ${-w - skew},${h} Z`;
    },
    6: (r) => `M ${-r},${-r} L ${r},${-r} L ${r},${r} L ${-r},${r} Z`,
    7: (r) => {
      // Trapezoid: wide base, narrow top
      const wTop = r * 0.9;
      const wBot = r * 1.6;
      const h = r * 1.1;
      return `M ${-wTop},${-h} L ${wTop},${-h} L ${wBot},${h} L ${-wBot},${h} Z`;
    },
    8: (r) => {
      const points = [];
      for (let i = 0; i < 8; i++) {
        const angle = (i * 2 * Math.PI) / 8;
        points.push(`${r * 1.2 * Math.cos(angle)},${r * 1.2 * Math.sin(angle)}`);
      }
      return `M ${points.join(' L ')} Z`;
    },
  };

  const grayscaleColors = [
    '#e5e5e5',
    '#cccccc',
    '#b3b3b3',
    '#999999',
    '#808080',
    '#666666',
    '#4d4d4d',
    '#333333',
  ];

  // draw.io shape style map for each factor number (1-8).
  // Use explicit shape= prefix (required for reliable rendering per draw.io docs).
  // Deliberately omit html= here — it is appended once at the end of each style string.
  const drawioShapeStyles = {
    1: 'ellipse;whiteSpace=wrap;', // Oval/Ellipse
    2: 'shape=triangle;direction=north;whiteSpace=wrap;', // Triangle (pointing up)
    3: 'rhombus;whiteSpace=wrap;', // Diamond
    4: 'shape=mxgraph.basic.pentagon;whiteSpace=wrap;', // Pentagon
    5: 'shape=parallelogram;whiteSpace=wrap;', // Parallelogram
    6: 'rounded=0;whiteSpace=wrap;', // Square/Rectangle
    7: 'shape=trapezoid;whiteSpace=wrap;', // Trapezoid
    8: 'shape=mxgraph.basic.octagon;whiteSpace=wrap;', // Octagon
  };

  // Color scale values (matching D3 colorScale domain 1-8)
  // const factorColors = [
  //   '#b4dffe',
  //   '#fdba74',
  //   '#86efac',
  //   '#ffe4b2',
  //   '#fca5a5',
  //   '#67e8f9',
  //   '#f9a8d4',
  //   '#d8b4fe',
  // ];

  const factorColors = [
    '#7cc0f0', // 1 - sky blue
    '#f5a742', // 2 - orange
    '#4cc9a0', // 4 - teal green
    '#e88fc0', // 5 - pink
    '#b39ddb', // 6 - lavender purple
    '#f07c5a', // 7 - coral
    '#f2e04a', // 3 - yellow
    '#b0b0b0', // 8 - neutral gray
  ];

  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth - 120,
    height: window.innerHeight - 220,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth - 190,
        height: window.innerHeight - 250,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /**
   ** Download the current graph state as an SVG file.
   ** Reads node positions directly from the live D3 simulation data bound to SVG elements.
   */
  const downloadSVG = async (saveToKade = false) => {
    if (!svgRef.current) return;
    const svgEl = svgRef.current;
    svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const svgData = svgEl.outerHTML;
    const preface = '<?xml version="1.0" standalone="no"?>\r\n';
    const svgContent = new Blob([preface, svgData], {
      type: 'image/svg+xml;charset=utf-8',
    });

    const svgString = preface + svgData;
    if (saveToKade === true) {
      return svgString;
    }

    // to buffer
    const arrayBuffer = await new Response(svgContent).arrayBuffer();

    const defaultPath = `${completeFileName}.svg`;

    const filepath = await window.electronAPI.showSaveSvgDialog(defaultPath);
    if (!filepath) {
      alert('Save operation was canceled.');
      return;
    }

    try {
      const result = await window.electronAPI.saveSVG(arrayBuffer, filepath);
      console.log(result);
    } catch (error) {
      console.error('Failed to save file:', error);
    }
  };

  /**
   ** Download the current graph state as a PNG image.
   */
  const downloadPngImage = async (saveToKade = false) => {
    if (!svgRef.current) return;
    const svgEl = document.querySelector('#forceGraph');
    const dateTime = `${currentDate()}__${currentTime()}`;
    const cleanFactorName = `correlation_network_(${correlationThreshold})`;

    const pngOptions = {
      customDownloadFileNames: [cleanFactorName],
    };

    let fileData;
    try {
      fileData = await d3ToPng(svgEl, completeFileName, {
        background: 'white',
        scale: 3,
        format: 'png',
        download: false,
        quality: 1,
      });
    } catch (error) {
      console.error('Failed to convert SVG to PNG:', error);
      return;
    }
    const buffer = fileData?.split(',')?.[1];
    if (!buffer) {
      console.error('PNG conversion returned no data.');
      return;
    }

    const defaultPath = `${completeFileName}.png`;

    if (saveToKade === true) {
      return buffer;
    }

    const filepath = await window.electronAPI?.showSavePngDialog(defaultPath);
    if (!filepath) {
      alert('Save operation was canceled.');
      return;
    }

    try {
      const result = await window.electronAPI.savePNG(buffer, filepath);
      console.log(result);
    } catch (error) {
      console.error('Failed to save PNG file:', error);
    }
  };

  /**
   ** Download the current graph state as a draw.io (.drawio) XML file.
   ** Reads node positions directly from the live D3 simulation data bound to SVG elements.
   */
  const downloadDrawio = async (saveToKade = false) => {
    if (!svgRef.current || !correlationData || correlationData.length === 0) return;

    // ── 1. Collect live node positions from rendered SVG ──────────────────────
    const nodePositions = {};
    const shapeSelector = isGrayscale ? 'path.node-shape' : 'circle.node-shape';

    d3.select(svgRef.current)
      .select('.zoom-container')
      .selectAll(shapeSelector)
      .each(function (d) {
        if (d && d.id) {
          nodePositions[d.id] = {
            x: d.x || 0,
            y: d.y || 0,
            pca: d.pca || 1,
            flagged: showAutoFlags && d.allFlagData && d.allFlagData[currentFactorIndex] === true,
          };
        }
      });

    // ── 2. Rebuild links (same logic as useEffect) ────────────────────────────
    const links = [];
    correlationData.forEach((row) => {
      const source = row.respondent;
      Object.keys(row).forEach((col) => {
        if (col !== 'respondent' && col !== source && col !== 'pca') {
          const value = row[col];
          if (Math.abs(value) >= minCorrelation && source < col) {
            links.push({ source, target: col, value });
          }
        }
      });
    });

    // ── 3. Compute a bounding-box offset so all coords are positive ───────────
    const positions = Object.values(nodePositions);
    if (positions.length === 0) {
      alert('No node data found. Please wait for the simulation to settle and try again.');
      return;
    }
    const minX = Math.min(...positions.map((p) => p.x));
    const maxX = Math.max(...positions.map((p) => p.x));
    const minY = Math.min(...positions.map((p) => p.y));

    // circle size constants (matching D3 node radius) height and width
    const NODE_W = 40;
    const NODE_H = 40;

    // Which factors are actually present — legend only shows these
    const activeFactors = Array.from(
      new Set(positions.map((p) => Math.max(1, Math.min(8, Math.round(p.pca) || 1))))
    ).sort((a, b) => a - b);

    // ── Legend geometry (sits ABOVE the graph, centered horizontally over it) ──
    const LEGEND_ITEM_H = 44;
    const LEGEND_SHAPE_SIZE = 30;
    const LEGEND_COL_W = 150;

    const legendBoxY = 20;
    const legendRowWidth = activeFactors.length * LEGEND_COL_W;
    const graphCenterX = (minX + maxX) / 2; // center of graph content, pre-offset
    const legendBoxX = Math.max(20, graphCenterX - legendRowWidth / 2);

    const corrKeyY = legendBoxY + 40 + LEGEND_ITEM_H + 20;
    const corrBlockBottom = corrKeyY + (showAutoFlags ? 126 : 93); // bottom of key/flag-note text
    const topMargin = corrBlockBottom + 40; // gap between legend and topmost node

    // Horizontal offset: simple positive-coords clamp (unchanged behavior)
    const offsetX = minX < 40 ? 40 - minX : 0;
    // Vertical offset: always reserve space for the legend block above the graph
    const offsetY = topMargin - minY;

    // ── 4. Build XML ──────────────────────────────────────────────────────────
    // draw.io renders cells in document order — later = on top.
    // We collect edges and nodes separately, then emit edges first so nodes
    // always appear above links.
    let cellId = 2; // draw.io reserves 0 and 1
    const nodeCellIds = {};
    const nodeXmlCells = []; // rendered last  → on top
    const edgeXmlCells = []; // rendered first → underneath

    // Nodes
    Object.entries(nodePositions).forEach(([id, pos]) => {
      const cid = cellId++;
      nodeCellIds[id] = cid;

      const factorNum = Math.max(1, Math.min(8, Math.round(pos.pca) || 1));
      const fillColor = isGrayscale ? grayscaleColors[0] : factorColors[factorNum - 1];
      const strokeColor = isGrayscale ? '#000000' : pos.flagged ? '#000000' : '#ffffff';
      const dashed = pos.flagged ? 'dashed=1;dashPattern=5 5;' : '';
      const baseStyle = isGrayscale ? drawioShapeStyles[factorNum] : 'ellipse;whiteSpace=wrap;'; // color mode always uses ellipse (circle)

      // Ensure html=0 is the only html= declaration (strip any from baseStyle first)
      const labelAlign =
        isGrayscale && factorNum === 2
          ? 'verticalAlign=bottom;spacingBottom=2;'
          : 'verticalAlign=middle;';
      const cleanBase = baseStyle.replace(/html=\d;?/g, '');
      const style = `${cleanBase}fillColor=${fillColor};strokeColor=${strokeColor};fontFamily=Arial;fontStyle=1;fontSize=12;${labelAlign}${dashed}html=0;`;

      // set circle width and height to 70% of NODE_W/H in grayscale mode, otherwise use full size. Factor 6 (square) gets a wider bounding box in grayscale only; color mode uses uniform circles.
      // Factor 6 (oval) gets a wider bounding box in grayscale only; color mode uses uniform circles
      let nodeW = isGrayscale ? NODE_W * 0.7 : NODE_W * 0.9;
      let nodeH = isGrayscale ? NODE_H * 0.7 : NODE_H * 0.9;

      const cx = Math.round(pos.x + offsetX - nodeW / 2);
      const cy = Math.round(pos.y + offsetY - nodeH / 2);

      nodeXmlCells.push(
        `<mxCell id="${cid}" value="${escapeXml(id)}" style="${escapeXml(style)}" vertex="1" parent="1">` +
          `<mxGeometry x="${cx}" y="${cy}" width="${nodeW}" height="${nodeH}" as="geometry"/>` +
          `</mxCell>`
      );
    });

    // Edges
    links.forEach((l) => {
      const srcId = nodeCellIds[l.source] ?? nodeCellIds[l.source?.id];
      const tgtId = nodeCellIds[l.target] ?? nodeCellIds[l.target?.id];
      if (srcId == null || tgtId == null) return;

      const strokeWidth = Math.max(1, Math.round(Math.abs(l.value) / 15));
      let edgeColor, edgeDash;

      if (isGrayscale) {
        edgeColor = l.value < 0 ? '#555555' : '#222222';
        edgeDash = l.value < 0 ? 'dashed=1;dashPattern=4 4;' : '';
      } else {
        edgeColor = l.value < 0 ? '#dc2626' : '#78bc21';
        edgeDash = '';
      }

      const edgeStyle =
        `endArrow=none;strokeColor=${edgeColor};strokeWidth=${strokeWidth};` +
        `opacity=60;${edgeDash}`;

      const cid = cellId++;
      edgeXmlCells.push(
        `<mxCell id="${cid}" value="" style="${escapeXml(edgeStyle)}" edge="1" source="${srcId}" target="${tgtId}" parent="1">` +
          `<mxGeometry relative="1" as="geometry"/>` +
          `</mxCell>`
      );
    });

    // ── 5. Build legend cells ─────────────────────────────────────────────────
    const legendXmlCells = [];

    // Legend title
    const legendTitleCid = cellId++;
    legendXmlCells.push(
      `<mxCell id="${legendTitleCid}" value="Factors" ` +
        `style="text;html=0;align=left;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;fontFamily=Arial;fontSize=13;fontStyle=1;" ` +
        `vertex="1" parent="1">` +
        `<mxGeometry x="${legendBoxX}" y="${legendBoxY}" width="120" height="30" as="geometry"/>` +
        `</mxCell>`
    );

    // Single row, one item per active factor
    activeFactors.forEach((factorNum, idx) => {
      const itemX = legendBoxX + idx * LEGEND_COL_W;
      const itemY = legendBoxY + 40;

      const fillColor = isGrayscale ? grayscaleColors[0] : factorColors[factorNum - 1];
      const baseStyle = isGrayscale ? drawioShapeStyles[factorNum] : 'ellipse;whiteSpace=wrap;';
      const labelAlign =
        isGrayscale && factorNum === 2
          ? 'verticalAlign=bottom;spacingBottom=4;'
          : 'verticalAlign=middle;';
      const cleanBase = baseStyle.replace(/html=\d;?/g, '');
      const swatchStyle = `${cleanBase}fillColor=${fillColor};strokeColor=#000000;fontFamily=Arial;fontSize=10;fontStyle=1;${labelAlign}html=0;`;

      const swatchW = LEGEND_SHAPE_SIZE;
      const swatchH = LEGEND_SHAPE_SIZE;

      const swatchCid = cellId++;
      legendXmlCells.push(
        `<mxCell id="${swatchCid}" value="${factorNum}" style="${escapeXml(swatchStyle)}" vertex="1" parent="1">` +
          `<mxGeometry x="${itemX}" y="${itemY}" width="${swatchW}" height="${swatchH}" as="geometry"/>` +
          `</mxCell>`
      );

      const labelCid = cellId++;
      legendXmlCells.push(
        `<mxCell id="${labelCid}" value="Factor ${factorNum}" ` +
          `style="text;html=0;align=left;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;fontFamily=Arial;fontSize=11;" ` +
          `vertex="1" parent="1">` +
          `<mxGeometry x="${itemX + swatchW + 6}" y="${itemY}" width="90" height="${swatchH}" as="geometry"/>` +
          `</mxCell>`
      );
    });

    // Correlation key title
    const corrTitleCid = cellId++;
    legendXmlCells.push(
      `<mxCell id="${corrTitleCid}" value="Correlation" ` +
        `style="text;html=0;align=left;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;fontFamily=Arial;fontSize=13;fontStyle=1;" ` +
        `vertex="1" parent="1">` +
        `<mxGeometry x="${legendBoxX}" y="${corrKeyY}" width="140" height="30" as="geometry"/>` +
        `</mxCell>`
    );

    const posColor = isGrayscale ? '#222222' : '#dc2626';
    const posCid = cellId++;
    legendXmlCells.push(
      `<mxCell id="${posCid}" value="" ` +
        `style="endArrow=none;strokeColor=${posColor};strokeWidth=3;" ` +
        `edge="1" parent="1">` +
        `<mxGeometry relative="1" as="geometry">` +
        `<mxPoint x="${legendBoxX}" y="${corrKeyY + 50}" as="sourcePoint"/>` +
        `<mxPoint x="${legendBoxX + 36}" y="${corrKeyY + 50}" as="targetPoint"/>` +
        `</mxGeometry>` +
        `</mxCell>`
    );
    const posLabelCid = cellId++;
    legendXmlCells.push(
      `<mxCell id="${posLabelCid}" value="Positive" ` +
        `style="text;html=0;align=left;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;fontFamily=Arial;fontSize=11;" ` +
        `vertex="1" parent="1">` +
        `<mxGeometry x="${legendBoxX + 44}" y="${corrKeyY + 37}" width="80" height="26" as="geometry"/>` +
        `</mxCell>`
    );

    const negColor = isGrayscale ? '#555555' : '#78bc21';
    const negDash = isGrayscale ? 'dashed=1;dashPattern=4 4;' : '';
    const negCid = cellId++;
    legendXmlCells.push(
      `<mxCell id="${negCid}" value="" ` +
        `style="endArrow=none;strokeColor=${negColor};strokeWidth=3;${negDash}" ` +
        `edge="1" parent="1">` +
        `<mxGeometry relative="1" as="geometry">` +
        `<mxPoint x="${legendBoxX}" y="${corrKeyY + 80}" as="sourcePoint"/>` +
        `<mxPoint x="${legendBoxX + 36}" y="${corrKeyY + 80}" as="targetPoint"/>` +
        `</mxGeometry>` +
        `</mxCell>`
    );
    const negLabelCid = cellId++;
    legendXmlCells.push(
      `<mxCell id="${negLabelCid}" value="Negative" ` +
        `style="text;html=0;align=left;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;fontFamily=Arial;fontSize=11;" ` +
        `vertex="1" parent="1">` +
        `<mxGeometry x="${legendBoxX + 44}" y="${corrKeyY + 67}" width="80" height="26" as="geometry"/>` +
        `</mxCell>`
    );

    if (showAutoFlags) {
      const flagNoteCid = cellId++;
      legendXmlCells.push(
        `<mxCell id="${flagNoteCid}" value="Dashed border = auto-flagged factor loading" ` +
          `style="text;html=0;align=left;verticalAlign=middle;resizable=0;points=[];autosize=1;strokeColor=none;fillColor=none;fontFamily=Arial;fontSize=10;fontStyle=2;" ` +
          `vertex="1" parent="1">` +
          `<mxGeometry x="${legendBoxX}" y="${corrKeyY + 100}" width="280" height="26" as="geometry"/>` +
          `</mxCell>`
      );
    }

    // Render order: edges first (bottom), then nodes (middle), then legend text (top)
    const allCells = [...edgeXmlCells, ...nodeXmlCells, ...legendXmlCells];

    const drawioXml =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<mxfile host="app.diagrams.net" version="21.0.0">\n` +
      `  <diagram name="Correlation Network">\n` +
      `    <mxGraphModel dx="1422" dy="762" grid="0" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="0" pageScale="1" pageWidth="1169" pageHeight="827" math="0" shadow="0">\n` +
      `      <root>\n` +
      `        <mxCell id="0"/>\n` +
      `        <mxCell id="1" parent="0"/>\n` +
      allCells.join('\n') +
      `\n      </root>\n` +
      `    </mxGraphModel>\n` +
      `  </diagram>\n` +
      `</mxfile>`;

    const filename = `KADE_${projectName}_${t('Correlation Network')}_${getDateTime()}_(${correlationThreshold})`;
    const defaultPath = `${filename}.drawio`;

    if (saveToKade === true) {
      return drawioXml;
    }

    const encoder = new TextEncoder();
    const bytes = encoder.encode(drawioXml);
    const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

    const filepath = await window.electronAPI?.showSaveDrawioDialog?.(defaultPath);
    if (!filepath) {
      alert('Save operation was canceled.');
      return;
    }

    try {
      await window.electronAPI.saveSVG(arrayBuffer, filepath);
    } catch (error) {
      console.error('Failed to save .drawio file:', error);
    }
  };

  // ** SAVE TO KADE ZIP **
  const saveToKadeZip = async () => {
    if (!svgRef.current) return;

    const [pngBuffer, drawioBuffer, svgBuffer] = await Promise.all([
      downloadPngImage(true),
      downloadDrawio(true),
      downloadSVG(true),
    ]);

    if (!pngBuffer || !drawioBuffer || !svgBuffer) {
      console.error('Failed to generate one or more buffers', {
        png: !!pngBuffer,
        drawio: !!drawioBuffer,
        svg: !!svgBuffer,
      });
      return;
    }

    addCorrelationGraphSavedImage({
      name: completeFileName,
      png: pngBuffer,
      drawio: drawioBuffer,
      context: `(${correlationThreshold})`,
      svg: svgBuffer,
      time: `${currentDate()}__${currentTime()}`,
    });
    notify();
  };

  /** Escape characters that are special in XML attribute values */
  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  const toggleGrayscale = () => {
    setIsGrayscale(!isGrayscale);
    updateSelectedPcaScenario('one'); // moved here from PcaScenarios
    updateShowAutoFlags(false);
  };

  const renderLegendFactors = (activeFactors) => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    const legendGroup = svg.select('.legend-group');
    if (legendGroup.empty()) return;

    // clear only the per-factor items, leave the label/explanation text alone
    legendGroup.selectAll('.legend-item').remove();

    const legendItemHeight = 35;
    const maxColumns = 8;
    const legendColumnWidth = 100;

    // use however many columns are actually needed, capped at maxColumns
    const activeColumns = Math.min(activeFactors.length, maxColumns);
    const legendTotalWidth = activeColumns * legendColumnWidth;
    const legendX = width / 2 - legendTotalWidth / 2; // now hugs just the active items
    const legendY = 10;

    activeFactors.forEach((factorNum, idx) => {
      const col = idx % maxColumns;
      const row = Math.floor(idx / maxColumns);
      const x = legendX + col * legendColumnWidth;
      const y = legendY + 20 + row * legendItemHeight;
      const legendItem = legendGroup
        .append('g')
        .attr('class', 'legend-item')
        .attr('transform', `translate(${x}, ${y})`);

      if (isGrayscale) {
        const legendR = 12;
        legendItem
          .append('path')
          .attr('d', shapeGenerators[factorNum](legendR))
          .attr('fill', grayscaleColors[0])
          .attr('stroke', '#000')
          .attr('stroke-width', 1.5);
      } else {
        legendItem
          .append('circle')
          .attr('r', 12)
          .attr('fill', colorScaleRef.current(factorNum))
          .attr('stroke', '#fff')
          .attr('stroke-width', 1.5);
      }

      legendItem
        .append('text')
        .attr('x', isGrayscale ? 22 : 16)
        .attr('y', 0)
        .attr('dy', '0.35em')
        .attr('class', 'text-xs')
        .attr('fill', '#000')
        .text(`Factor ${factorNum}`);
    });
  };

  const toggleFreezeLayout = () => {
    const simulation = simulationRef.current;
    const nodes = nodesRef.current;

    if (!simulation || !nodes.length) return;

    if (forceGraphFrozen) {
      // Release all fixed positions
      nodes.forEach((node) => {
        node.fx = null;
        node.fy = null;
      });
      unfreezeForceGraph();
      // Restart from the current positions
      simulation.alphaTarget(0).alpha(0.5).restart();
    } else {
      // Stop the simulation immediately
      simulation.stop();
      // Capture the current positions
      const positions = nodes.map((node) => ({
        id: node.id,
        x: node.x,
        y: node.y,
      }));
      // Fix all nodes at their current positions
      nodes.forEach((node) => {
        node.fx = node.x;
        node.fy = node.y;
        node.vx = 0;
        node.vy = 0;
      });
      freezeForceGraph(positions);
    }
  };

  // ** Main D3 rendering effect **
  useEffect(() => {
    if (!correlationData || correlationData.length === 0 || !svgRef.current) return;

    d3.select(svgRef.current).selectAll('*').remove();
    const { forceGraphFrozen: isFrozen, forceGraphNodePositions: savedPositions } =
      structureState.getState();
    const positionMap = new Map(savedPositions.map((position) => [position.id, position]));
    // Ensure the saved layout belongs to the current set of nodes
    const canRestore =
      isFrozen &&
      positionMap.size === correlationData.length &&
      correlationData.every((d) => positionMap.has(d.respondent));
    if (isFrozen && !canRestore) {
      structureState.getState().unfreezeForceGraph();
    }
    const nodes = correlationData.map((d) => {
      const saved = canRestore ? positionMap.get(d.respondent) : null;
      return {
        id: d.respondent,
        pc: d.pc,
        flag: d.flag,
        pca: d.pc?.[currentFactorIndexRef.current] ?? 1,
        allPcData: d.pc,
        allFlagData: d.flag,

        ...(saved
          ? {
              x: saved.x,
              y: saved.y,
              fx: saved.x,
              fy: saved.y,
              vx: 0,
              vy: 0,
            }
          : {}),
      };
    });
    nodesRef.current = nodes;

    const links = [];
    correlationData.forEach((row) => {
      const source = row.respondent;
      Object.keys(row).forEach((col) => {
        if (col !== 'respondent' && col !== source && col !== 'pca') {
          const value = row[col];
          if (Math.abs(value) >= minCorrelation) {
            if (source < col) {
              links.push({ source, target: col, value });
            }
          }
        }
      });
    });

    const svg = d3
      .select(svgRef.current)
      .attr('width', windowSize.width)
      .attr('height', windowSize.height)
      .attr('viewBox', [0, 0, windowSize.width, windowSize.height])
      .attr('font-family', 'Arial, sans-serif');

    svg
      .append('text')
      .attr('x', windowSize.width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .attr('class', 'text-xl font-semibold')
      .text(title);

    svg
      .append('text')
      .attr('x', windowSize.width / 2)
      .attr('y', 55)
      .attr('text-anchor', 'middle')
      .attr('class', 'text-sm text-gray-500')
      .text(subtitle);

    const colorScale = d3.scaleOrdinal().domain([1, 2, 3, 4, 5, 6, 7, 8]).range(factorColors);

    colorScaleRef.current = colorScale;

    const legendGroup = svg.append('g').attr('class', 'legend-group');
    const legendItemHeight = 35;
    const legendColumns = 8;
    const legendColumnWidth = 100;
    const legendTotalWidth = legendColumns * legendColumnWidth;
    const legendX = windowSize.width / 2 - legendTotalWidth / 2;
    const legendY = 10;

    legendGroup
      .append('text')
      .attr('x', windowSize.width / 2 - legendTotalWidth / 2 - 120)
      .attr('y', legendY)
      .attr('class', 'text-sm font-semibold')
      .attr('fill', '#000');

    const zoomContainer = svg.append('g').attr('class', `zoom-container`);

    zoomContainer
      .append('rect')
      .attr('width', windowSize.width)
      .attr('height', windowSize.height - 150)
      .attr('transform', `translate(0, 150)`)
      .attr('fill', 'transparent')
      .style('cursor', 'grab');

    const g = zoomContainer.append('g').attr('transform', 'translate(0, 150)');

    const zoom = d3
      .zoom()
      .scaleExtent([0.1, 10])
      .filter(function (event) {
        return event.type !== 'mousedown' || !event.target.closest('.node-shape');
      })
      .on('zoom', (event) => {
        const { x, y, k } = event.transform;

        g.attr('transform', `translate(0, 150) ${event.transform}`);

        structureState.getState().updateForceGraphZoom({ x, y, k });
      });

    zoomContainer.call(zoom);

    // Restore the previous zoom and pan
    const savedZoom = structureState.getState().forceGraphZoom;

    if (savedZoom) {
      zoomContainer.call(
        zoom.transform,
        d3.zoomIdentity.translate(savedZoom.x, savedZoom.y).scale(savedZoom.k)
      );
    }

    zoomContainer
      .on('mousedown.cursor', function (event) {
        if (event.target.tagName !== 'circle') {
          d3.select(this).select('rect').style('cursor', 'grabbing');
        }
      })
      .on('mouseup.cursor', function () {
        d3.select(this).select('rect').style('cursor', 'grab');
      });

    const linkColorScale = d3
      .scaleLinear()
      .domain([-100, 0, 100])
      .range(isGrayscale ? ['#555555', '#cccccc', '#222222'] : ['#dc2626', '#e5e7eb', '#78bc21']);

    const linkWidthScale = d3.scaleLinear().domain([0, 100]).range([1, 8]);

    const simulation = d3
      .forceSimulation(nodes)
      .force(
        'link',
        d3
          .forceLink(links)
          .id((d) => d.id)
          .distance((d) => 200 - Math.abs(d.value))
          .strength((d) => Math.abs(d.value) / 100)
      )
      .force('charge', d3.forceManyBody().strength(forceStrength))
      .force('center', d3.forceCenter(width / 2, (height - 250) / 2))
      .force('collision', d3.forceCollide().radius(30));

    // freeze the simulation if we have saved positions to restore
    simulationRef.current = simulation;
    if (canRestore) {
      simulation.stop();
    }

    const tooltip = d3.select(tooltipRef.current);

    const link = g
      .append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', (d) => linkColorScale(d.value))
      .attr('stroke-width', (d) => linkWidthScale(Math.abs(d.value)))
      .attr('stroke-opacity', 0.6)
      .style('stroke-dasharray', (d) => {
        if (isGrayscale && d.value < 0) return '8, 4';
        return 'none';
      });

    const node = g
      .append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .call(
        d3
          .drag()
          .filter((event) => {
            return !structureState.getState().forceGraphFrozen && !event.ctrlKey && !event.button;
          })
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended)
      );
    // .call(d3.drag().on('start', dragstarted).on('drag', dragged).on('end', dragended));

    if (isGrayscale) {
      node
        .append('path')
        .attr('d', (d) => {
          const pcaValue = d.pca || 1;
          const shapeGen = shapeGenerators[pcaValue] || shapeGenerators[1];
          return shapeGen(NODE_RADIUS);
        })
        .attr('fill', grayscaleColors[0])
        .attr('stroke', '#000')
        .attr('stroke-width', 2)
        .style('stroke-dasharray', (d) => {
          if (!showAutoFlags) return 'none';
          return d.allFlagData && d.allFlagData[currentFactorIndexRef.current] ? '5, 5' : 'none';
        })
        .style('cursor', 'pointer')
        .attr('class', 'node-shape');
    } else {
      node
        .append('circle')
        .attr('r', NODE_RADIUS)
        .attr('fill', (d) => colorScale(d.pca || 1))
        .attr('stroke', (d) => {
          if (!showAutoFlags) return '#fff';
          return d.allFlagData && d.allFlagData[currentFactorIndexRef.current] ? '#000' : '#fff';
        })
        .attr('stroke-width', 2)
        .style('stroke-dasharray', (d) => {
          if (!showAutoFlags) return 'none';
          return d.allFlagData && d.allFlagData[currentFactorIndexRef.current] ? '5, 5' : 'none';
        })
        .style('cursor', 'pointer')
        .attr('class', 'node-shape');
    }

    // text labels on top of shapes
    node
      .append('text')
      .text((d) => d.id)
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => {
        if (isGrayscale && (d.pca === 2 || d.allPcData?.[currentFactorIndex] === 2))
          return '0.45em';
        return '0.35em';
      })
      .attr('class', 'text-xs font-semibold cursor-default pointer-events-none')
      .attr('fill', '#000');

    node
      .on('mouseover', function (event, d) {
        link
          .style('stroke-opacity', (l) => (l.source.id === d.id || l.target.id === d.id ? 1 : 0.1))
          .style('stroke-width', (l) =>
            l.source.id === d.id || l.target.id === d.id
              ? linkWidthScale(Math.abs(l.value)) * 1.5
              : linkWidthScale(Math.abs(l.value))
          );

        const shapeSelector = isGrayscale ? 'path' : 'circle';
        node.select(shapeSelector).style('opacity', (n) => {
          if (n.id === d.id) return 1;
          const connected = links.some(
            (l) =>
              (l.source.id === d.id && l.target.id === n.id) ||
              (l.target.id === d.id && l.source.id === n.id)
          );
          return connected ? 1 : 0.3;
        });

        const connections = links
          .filter((l) => l.source.id === d.id || l.target.id === d.id)
          .map((l) => {
            const other = l.source.id === d.id ? l.target.id : l.source.id;
            return `${other}: ${l.value}`;
          })
          .join('<br>');

        tooltip
          .style('opacity', 1)
          .html(`<strong>${d.id}</strong><br>Connections:<br>${connections}`)
          .style('left', `${event.pageX - 130}px`)
          .style('top', `${event.pageY - 100}px`);
      })
      .on('mouseout', function () {
        link
          .style('stroke-opacity', 0.6)
          .style('stroke-width', (d) => linkWidthScale(Math.abs(d.value)));
        const shapeSelector = isGrayscale ? 'path' : 'circle';
        node.select(shapeSelector).style('opacity', 1);
        tooltip.style('opacity', 0);
      });

    // manually update positions on each tick, so we can also call it once immediately to render the initial state
    const updatePositions = () => {
      link
        .attr('x1', (d) => d.source.x)
        .attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x)
        .attr('y2', (d) => d.target.y);
      node.attr('transform', (d) => `translate(${d.x},${d.y})`);
    };
    simulation.on('tick', updatePositions);
    // Render immediately, even if the simulation is stopped
    updatePositions();

    function dragstarted(event, d) {
      event.sourceEvent.stopPropagation();
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event, d) {
      event.sourceEvent.stopPropagation();
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event, d) {
      event.sourceEvent.stopPropagation();
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    const resetZoomFn = () => {
      zoomContainer.transition().duration(750).call(zoom.transform, d3.zoomIdentity);
    };
    svg.node().resetZoom = resetZoomFn;
    // Restore the current PCA scenario after rebuilding the graph
    handleSelectionChange(null, currentFactorIndexRef.current);

    return () => {
      simulation.stop();
      simulationRef.current = null;
      nodesRef.current = [];
    };
  }, [
    correlationData,
    width,
    height,
    title,
    subtitle,
    minCorrelation,
    isGrayscale,
    forceStrength,
    forceGraphFrozen,
    showAutoFlags,
  ]);

  const resetZoom = () => {
    if (svgRef.current && svgRef.current.resetZoom) {
      svgRef.current.resetZoom();
    }
  };

  useEffect(() => {
    if (!svgRef.current) return;
    const shapeSelector = isGrayscale ? 'path.node-shape' : 'circle.node-shape';
    d3.select(svgRef.current)
      .select('.zoom-container')
      .selectAll(shapeSelector)
      .attr('stroke', (d) => {
        if (!d || !d.id) return isGrayscale ? '#000' : '#fff';
        if (!showAutoFlags) return isGrayscale ? '#000' : '#fff';
        const hasFlag = d.allFlagData && d.allFlagData[currentFactorIndex] === true;
        if (isGrayscale) return '#000';
        return hasFlag ? '#000' : '#fff';
      })
      .style('stroke-dasharray', (d) => {
        if (!d || !d.id) return 'none';
        if (!showAutoFlags) return 'none';
        const hasFlag = d.allFlagData && d.allFlagData[currentFactorIndex] === true;
        return hasFlag ? '5, 5' : 'none';
      });
  }, [showAutoFlags, isGrayscale, currentFactorIndex]);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.select('.legend-explanation').remove();
    if (showAutoFlags) {
      svg
        .select('.legend-group')
        .append('text')
        .attr('class', 'legend-explanation')
        .attr('x', windowSize.width / 2 - 18)
        .attr('y', 76)
        .attr('text-anchor', 'middle')
        .attr('fill', '#666')
        .text('Dashed border indicates an auto-flagged factor loading.');
    }
  }, [showAutoFlags, width]);

  const handleSelectionChange = (id, value) => {
    const factorIndex = Number(value);

    currentFactorIndexRef.current = factorIndex;

    if (!svgRef.current || !colorScaleRef.current) return;

    value = factorIndex;

    const shapeSelector = isGrayscale ? 'path.node-shape' : 'circle.node-shape';
    const shapes = d3.select(svgRef.current).select('.zoom-container').selectAll(shapeSelector);

    const activeFactorsSet = new Set();
    shapes.each(function (d) {
      if (!d) return;
      d.pca = d.allPcData?.[value] ?? 1;
      activeFactorsSet.add(d.pca);
    });
    renderLegendFactors(Array.from(activeFactorsSet).sort((a, b) => a - b));

    shapes
      .attr('stroke', (d) => {
        if (!d || !d.id) return isGrayscale ? '#000' : '#fff';
        if (!showAutoFlags) return isGrayscale ? '#000' : '#fff';
        const hasFlag = d.allFlagData && d.allFlagData[value] === true;
        if (isGrayscale) return '#000';
        return hasFlag ? '#000' : '#fff';
      })
      .style('stroke-dasharray', (d) => {
        if (!d || !d.id) return 'none';
        if (!showAutoFlags) return 'none';
        const hasFlag = d.allFlagData && d.allFlagData[value] === true;
        return hasFlag ? '5, 5' : 'none';
      })
      .attr('stroke-width', 2)
      .attr('fill', (d) => {
        if (!d || !d.id) return isGrayscale ? '#e5e5e5' : '#d1d5db';
        if (!d.allPcData || d.allPcData[value] == null) return isGrayscale ? '#e5e5e5' : '#d1d5db';
        const factorNum = d.allPcData[value];
        if (isGrayscale) return grayscaleColors[0];
        return colorScaleRef.current(factorNum);
      });

    if (isGrayscale) {
      d3.select(svgRef.current)
        .select('.zoom-container')
        .selectAll('path.node-shape')
        .attr('d', (d) => {
          if (!d || !d.id) return shapeGenerators[1](NODE_RADIUS);
          if (d.allPcData && d.allPcData[value]) {
            const factorNum = d.allPcData[value];
            const shapeGen = shapeGenerators[factorNum] || shapeGenerators[1];
            return shapeGen(NODE_RADIUS);
          }
          return shapeGenerators[1](NODE_RADIUS);
        });
    }
  };

  return (
    <>
      <ToastContainer transition={Zoom} />
      <div className="text-4xl mb-2 mt-3">{t('Correlation Network')}</div>
      <div className="h-[93%]">
        {/* Controls and legend */}
        <div className="flex w-full text-basis h-auto min-h-20 items-center flex-wrap">
          <div className="flex gap-5 items-center justify-left w-full  flex-wrap">
            <DebouncedNumberInput
              value={correlationThreshold}
              label={t('Cutoff')}
              min={0}
              max={1}
              step={0.01}
              debounceMs={500}
            />
            <ForceGraphDataSelectRadio />

            {/* Correlation legend */}
            <div className="flex flex-col gap-2 text-sm border-gray-200">
              <div className="flex items-center gap-2">
                <div
                  className={`w-6 h-0.5 shrink-0 ${isGrayscale ? 'bg-gray-800' : 'bg-[#78bc21]'}`}
                  style={{ height: '4px' }}
                ></div>
                <span>{t('Positive Correlation')}</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 shrink-0"
                  style={
                    isGrayscale
                      ? {
                          backgroundImage:
                            'repeating-linear-gradient(to right, #9ca3af 0px, #9ca3af 4px, transparent 4px, transparent 8px)',
                          height: '4px',
                        }
                      : { backgroundColor: '#dc2626', height: '4px' }
                  }
                ></div>
                <span>{t('Negative Correlation')}</span>
              </div>
            </div>
            <PcaScenarios
              onSelectionChange={handleSelectionChange}
              isGrayscale={isGrayscale}
              selectedIndex={currentFactorIndex}
            />
            <div className="flex flex-col items-left">
              {/* Autoflag toggle */}
              <div className="flex flex-col items-center ">
                <label className="text-sm font-sm mb-1 mr-3">{t('Attraction Strength')}</label>
                <div className="flex h-3.5 mb-0.5 flex-row items-center gap-3">
                  <input
                    type="range"
                    min={-50}
                    max={-1}
                    step={1}
                    value={forceStrength}
                    onChange={(e) => setForceStrength(Number(e.target.value))}
                    className="w-32 h-4 mb-2"
                    style={{ accentColor: '#a5d6a7' }}
                  />
                  <div className="text-sm w-6 mb-2">{100 + forceStrength}</div>
                </div>
              </div>
              {/* FREEZE LAYOUT */}
              <button
                type="button"
                onClick={toggleFreezeLayout}
                aria-pressed={forceGraphFrozen}
                className={`px-4 py-2 h-8 w-47 rounded-md transition-colors flex items-center justify-center gap-2 text-black hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] ${forceGraphFrozen ? 'bg-primary-button' : 'bg-grey-button'}`}
                title={
                  forceGraphFrozen
                    ? t('Resume the force simulation')
                    : t('Lock the current node positions')
                }
              >
                {forceGraphFrozen ? (
                  <Lock className="w-5 h-5 shrink-0" />
                ) : (
                  <LockOpen className="w-5 h-5 shrink-0" />
                )}

                {forceGraphFrozen ? t('Unfreeze Layout') : t('Freeze Layout')}
              </button>
            </div>
            {/* end autoflag toggle and strength slider */}
            {/* reset and grayscale buttons div */}
            <div className="flex flex-col gap-2 items-left">
              {/* AUTO-FLAG TOGGLE */}
              <button
                onClick={() => updateShowAutoFlags(!showAutoFlags)}
                className={`px-4 pr-7 py-2 h-8 w-47 rounded-md transition-colors flex items-center justify-center gap-4  ${
                  showAutoFlags
                    ? 'bg-primary-button text-black hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent]'
                    : 'bg-grey-button text-black hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent]'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
                  />
                </svg>
                {t('Auto-Flag')} {showAutoFlags ? t('ON') : t('OFF')}
              </button>
              {/* GRAYSCALE MODE */}
              <button
                onClick={toggleGrayscale}
                className="px-4 py-2 h-8 w-47 rounded-md transition-colors flex items-center gap-2 bg-grey-button text-black hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent]"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                  />
                </svg>
                {isGrayscale ? t('Color Mode') : t('Grayscale Mode')}
              </button>
            </div>
            {/* download buttons div */}
            <div className="flex flex-col gap-2 items-left">
              {/* DOWNLOAD PNG */}
              <button
                onClick={() => downloadPngImage(false)}
                className="px-4 py-2 h-8 bg-grey-button text-black rounded-md hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] transition-colors flex items-center gap-2"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                {t('Download PNG')}
              </button>

              {/* DOWNLOAD DRAWIO */}
              <button
                onClick={() => downloadDrawio(false)}
                className="px-4 py-2 h-8 bg-grey-button text-black rounded-md hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] transition-colors flex items-center gap-2"
                title="Export the current graph layout as a draw.io diagram (.drawio)"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                {t('Download draw.io')}
              </button>
            </div>
            <div className="flex flex-col gap-2 items-left">
              {/* DOWNLOAD SVG */}
              <button
                onClick={() => downloadSVG(false)}
                className="px-4 py-2 h-8 bg-grey-button text-black rounded-md hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] transition-colors flex items-center gap-2"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                {t('Download SVG')}
              </button>

              {/* DOWNLOAD SAVE TO KADE ZIP */}
              <button
                onClick={saveToKadeZip}
                className="px-4 py-2 h-8 bg-grey-button text-black rounded-md hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] transition-colors flex items-center gap-2"
                title="Export the current graph layout as a draw.io diagram (.drawio)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 20H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10l4 4v3" />
                  <path d="M7 3v4h7V3" />
                  <path d="M7 20v-6h4" />
                  <path d="M18 14v7" />
                  <path d="M14.5 17.5h7" />
                </svg>
                {t('Save to KADE Zip')}
              </button>
            </div>
          </div>
        </div>
        {/* Graph canvas height and controls overlay */}
        <div className="h-[90%]" id="svgOuterContainer">
          {/* ── Graph canvas ── */}
          <div
            id="svgInnerContainer"
            className="relative bg-white h-full rounded-lg flex-1 overflow-hidden outline-2 outline-gray-100"
          >
            <svg id="forceGraph" ref={svgRef}></svg>
            <div
              ref={tooltipRef}
              className="absolute bg-white border-2 border-solid border-gray-800 rounded-md p-3 pointer-events-none shadow-lg text-sm max-w-xs"
            />
          </div>

          {/* ── Controls overlay ── */}
          <div className="absolute bottom-10 right-10 w-50 bg-white rounded-md shadow-md p-2 text-xs text-gray-600">
            <div className="mb-1 font-semibold">Controls:</div>
            <div>🖱️ {t('Scroll to zoom')}</div>
            <div>🖐️ {t('Drag background to pan')}</div>
            <div>👆 {t('Drag nodes to move')}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default memo(ForceGraph);
