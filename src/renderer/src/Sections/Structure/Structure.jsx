import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import correlationState from '../GlobalState/correlationState';
import appState from '../GlobalState/appState';
import structureState from '../GlobalState/structureState';

import StructViz from './StructViz';
import ForceGraph from '../Correlations/ForceDirectedGraph/ForceDirectedGraph';

const Structure = () => {
  const structureTabActive = structureState((state) => state.structureTabActive);
  const updateStructureTabActive = structureState((state) => state.updateStructureTabActive);
  const corelationDataPos = correlationState((state) => state.forcedGraphDataPos);
  const corelationDataNeg = correlationState((state) => state.forcedGraphDataNeg);
  const corelationDataAll = correlationState((state) => state.forcedGraphDataAll);
  const linkFilter = correlationState((state) => state.linkFilter);
  const correlationThreshold = correlationState((state) => state.correlationThreshold);
  const factorIndices = correlationState((state) => state.factorIndices);
  const updateIsStructureButtonGreen = appState((state) => state.updateIsStructureButtonGreen);
  const isDataButtonGreen = appState((state) => state.isDataButtonGreen);
  const isInputButtonGreen = appState((state) => state.isInputButtonGreen);
  const isCorrelationsButtonGreen = appState((state) => state.isCorrelationsButtonGreen);
  const showCorrelationMatrix = correlationState((state) => state.showCorrelationMatrix);

  const { t } = useTranslation();

  let forcedGraphData;
  if (linkFilter === 'positive') {
    forcedGraphData = corelationDataPos;
  } else if (linkFilter === 'negative') {
    forcedGraphData = corelationDataNeg;
  } else {
    forcedGraphData = corelationDataAll;
  }

  useEffect(() => {
    if (isDataButtonGreen && isInputButtonGreen && isCorrelationsButtonGreen) {
      updateIsStructureButtonGreen(true);
    }
  }, []);

  const tabs = [
    {
      title: 'Heirarchy',
      content: <StructViz />,
    },
    {
      title: 'Network',
      content: (
        <ForceGraph
          data={forcedGraphData}
          correlationThreshold={correlationThreshold}
          factorIndices={factorIndices}
        />
      ),
    },
  ];

  if (!showCorrelationMatrix) {
    return (
      <div className="bg-[#f5f6f8] min-h-full pl-10 pt-10">
        <div className="flex flex-col items-center justify-center gap-2 w-150  text-balance p-12 bg-white rounded-lg shadow-md border-2 border-gray-200 ">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">
            {t('No correlation data available')}
          </h2>
          <div className="flex text-center text-lg text-gray-600">
            {t("Please check your data or settings in section '2. Project'")}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`
        bg-white
        w-full
        box-border
        overflow-auto
        h-full
        transition-[visibility,opacity]
        duration-500
        text-black
      `}
    >
      <div className="tabs tabs-box flex bg-[#d6dbe0] h-[100%] rounded-none">
        <input
          type="radio"
          name="my_tabs_Corr"
          className={`tab basis-[12vw] text-[clamp(1rem,1.5vw,1.1rem)] hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] ${structureTabActive === 'tab1' ? 'tab-active font-semibold bg-[#a5d6a7]' : 'bg-[#d6dbe0]'}`}
          aria-label={tabs[1].title}
          onClick={() => updateStructureTabActive('tab1')}
        />

        <div className="tab-content bg-[#f5f6f8]! border-base-300 p-4">{tabs[1].content}</div>

        <input
          type="radio"
          name="my_tabs_Corr"
          className={`tab basis-[12vw] text-[clamp(1rem,1.5vw,1.1rem)] hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] ${structureTabActive === 'tab2' ? 'tab-active font-semibold bg-[#a5d6a7]' : 'bg-[#d6dbe0]'}`}
          aria-label={tabs[0].title}
          onClick={() => updateStructureTabActive('tab2')}
        />

        <div className="tab-content box-border overflow-auto bg-[#f5f6f8]! border-base-300 p-4 pb-0">
          {tabs[0].content}
        </div>
      </div>
    </div>
  );
};

export default Structure;
