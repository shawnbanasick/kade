import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const structureState = create(
  immer((set) => ({
    initialEdges: [],
    initialNodes: [],
    lineDisplayCutoff: 0.4,
    adjustVerticalSpacing: 40,
    displayAutoflaggedQSortsNum: false,
    boxWidth: 'variance',
    responseArray: [],
    refreshVizButtonColor: '#d6dbe0',
    structureTabActive: 'tab1',
    structureCorrelationThreshold: 0.3,
    horizontalSpacing: 20,
    verticalSpacing: 100,
    explainedVarianceArrays: [],
    showAutoFlags: false,
    selectedPcaScenario: 'one',
    hasParallelAnalysisFinished: false,
    forceGraphFrozen: false,
    forceGraphNodePositions: [],
    forceGraphZoom: { x: 0, y: 0, k: 1 },
    statementListsById: {},
    nodeSizeMode: 'variance', // 'constant' or 'variance'
    varianceScaleFactor: 8, // default scaling
    showEdgeLabels: true,
    colorMode: 'bw', // 'color' | 'bw'
    selected: null, // { level, factor }
    tab: 'participants', // 'participants | statements'
    forceGraphGrayscale: false,
    forceGraphStrength: -5,
    nodeToDataId: {},

    updateNodeToDataId: (inputValue) => set({ nodeToDataId: inputValue }),
    setForceGraphGrayscale: (v) => set({ forceGraphGrayscale: v }),
    setForceGraphStrength: (v) => set({ forceGraphStrength: v }),
    updateIsGrayscale: (inputValue) => set({ isGrayscale: inputValue }),
    updateForceStrength: (inputValue) => set({ forceStrength: inputValue }),
    updateCurrentFactorIndex: (inputValue) => set({ currentFactorIndex: inputValue }),
    updateTab: (inputValue) => set({ tab: inputValue }),
    updateNodeSizeMode: (inputValue) => set({ nodeSizeMode: inputValue }),
    updateVarianceScaleFactor: (inputValue) => set({ varianceScaleFactor: inputValue }),
    updateShowEdgeLabels: (inputValue) => set({ showEdgeLabels: inputValue }),
    updateColorMode: (inputValue) => set({ colorMode: inputValue }),
    updateSelected: (inputValue) => set({ selected: inputValue }),

    updateStatementListsById: (inputValue) => set({ statementListsById: inputValue }),
    updateForceGraphZoom: (value) => set({ forceGraphZoom: value }),
    freezeForceGraph: (positions) =>
      set({
        forceGraphFrozen: true,
        forceGraphNodePositions: positions,
      }),
    unfreezeForceGraph: () =>
      set({
        forceGraphFrozen: false,
        forceGraphNodePositions: [],
      }),
    updateHasParallelAnalysisFinished: (inputValue) =>
      set({ hasParallelAnalysisFinished: inputValue }),
    updateSelectedPcaScenario: (inputValue) => set({ selectedPcaScenario: inputValue }),
    updateShowAutoFlags: (inputValue) => set({ showAutoFlags: inputValue }),
    updateExplainedVarianceArrays: (inputValue) => set({ explainedVarianceArrays: inputValue }),
    updateVerticalSpacing: (inputValue) => set({ verticalSpacing: inputValue }),
    updateHorizontalSpacing: (inputValue) => set({ horizontalSpacing: inputValue }),
    updateStructureCorrelationThreshold: (inputValue) =>
      set({ structureCorrelationThreshold: inputValue }),
    updateStructureTabActive: (inputValue) => set({ structureTabActive: inputValue }),
    updateRefreshVizButtonColor: (inputValue) => set({ refreshVizButtonColor: inputValue }),
    updateResponseArray: (inputValue) => set({ responseArray: inputValue }),
    updateBoxWidth: (inputValue) => set({ boxWidth: inputValue }),
    updateDisplayAutoflaggedQSortsNum: (inputValue) =>
      set({ displayAutoflaggedQSortsNum: inputValue }),
    updateInitialEdges: (inputValue) => set({ initialEdges: inputValue }),
    updateInitialNodes: (inputValue) => set({ initialNodes: inputValue }),
    updateLineDisplayCutoff: (inputValue) => set({ lineDisplayCutoff: inputValue }),
    updateAdjustVerticalSpacing: (inputValue) => set({ adjustVerticalSpacing: inputValue }),
  }))
);

export default structureState;
