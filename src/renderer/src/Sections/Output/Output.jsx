import { useState, useEffect } from 'react';

import { ToastContainer, toast, Zoom } from 'react-toastify';
import { useTranslation } from 'react-i18next';

import outputState from '../GlobalState/outputState';
import calcState from '../GlobalState/calcState';
import loadingState from '../GlobalState/loadingState';

import FactorsTable from './Factors Table/FactorsTable';
import FactorVizOptions from './FactorViz/FactorVizOptions';
import FactorVizDispatch from './FactorVisualizations/FactorVizDispatch';
import RefreshFactorVizButton from './FactorVisualizations/RefreshFactorVizButton';
import DownloadResultsButtons from './DownloadResultsButtons/DownloadResultsButtons';
import MultipleFactorsFlaggedWarningModal from './MultipleFactorsFlaggedWarningModal';
import ShowVizOptionsButton from './DisplayVisualizationsButtons/ShowVizOptionsButton';
import OutputFactorTablesTransitionContainer from './OutputFactorTablesTransitionContainer';
import NoLoadingsFlaggedWarningModal from '../Loadings/LoadingsTable/NoLoadingsFlaggedWarningModal';
import FactorSelectionForOutputButtons from './FactorSelectionForOutput/FactorSelectionForOutputButtons';
import DistStateSigLevelDrop1 from './FactorSelectionForOutput/DistStateSigLevelDrop1';
import DistStateSigLevelDrop2 from './FactorSelectionForOutput/DistStateSigLevelDrop2';
import DistinguishingStatementsList from './DistinguishingStatementsDisplay/DistingishingStatementsList';
import DownloadDocxOptionsBox from './DownloadResultsButtons/DownloadDocxOptionsBox';
import DocxFormatButtons from './DownloadResultsButtons/DocxFormatButtons';
import DocxIncludeDataOption from './DownloadResultsButtons/DocxIncludeDataOption';
import DownloadResultsAsDocx from './DownloadResultsButtons/DownloadResultsAsDocx';
import ConsensusStatementsList from './ConsensusStatementsDisplay/ConsensusStatementsList';
import ResultsCohenButtons1 from './ResultsCohenButtons1';
import ResultsCohenButtons2 from './ResultsCohenButtons2';
import ResultsCalcOutputButton from './ResultsCalcOutputButton';
import ResultsDistMethodButtons from './ResultsDistMethodButtons';
import FactorVizOptionsDrawer from './FactorVisualizations/FactorVizOptionsDrawer';

// import DisplayVisualizationsButtons from './DisplayVisualizationsButtons/DisplayVisualizationsButtons';

import i18n from 'i18next';

const Output = () => {
  const { t } = useTranslation();
  let displayState = outputState((state) => state.showDocxOptions);
  const updateShowDocxOptions = outputState((state) => state.updateShowDocxOptions);
  const updateOutputActiveTabIndex = outputState((state) => state.updateOutputActiveTabIndex);
  const outputActiveTabIndex = outputState((state) => state.outputActiveTabIndex);
  const updateNotifyOutputDistStateError = outputState(
    (state) => state.updateNotifyOutputDistStateError
  );
  const showTableDataNotSentWarning = outputState((state) => state.showTableDataNotSentWarning);
  const showNotification = outputState((state) => state.notifyOutputDistStateError);
  const resultsDistIdentType = outputState((state) => state.resultsDistIdentType);
  const shouldDisplayFactorVizOptions = outputState((state) => state.shouldDisplayFactorVizOptions);
  const updateShouldDisplayFactorVizOptions = outputState(
    (state) => state.updateShouldDisplayFactorVizOptions
  );
  const displayOutputTabContent = outputState((state) => state.displayOutputTabContent);
  const userSelectedFactors = outputState((state) => state.userSelectedFactors);
  const showLoadingsTable = loadingState((state) => state.showLoadingsTable);

  const notifyError = async () => {
    await toast.error('Error >>> Reset threshold levels', {
      className: 'outputToast',
      progressClassName: 'outputToastProgress',
      bodyClassName: 'outputToastBody',
    });
    await updateNotifyOutputDistStateError(false);
  };

  // MODDAL TRANSITION STATE
  const TRANSITION_MS = 100; // keep in sync with the tailwind CSS transition duration
  const [mounted, setMounted] = useState(false); // is it in the DOM?
  const [visible, setVisible] = useState(false); // is it in its "open" style?

  useEffect(() => {
    if (displayState) {
      setMounted(true);
      // Wait one frame so the browser paints the "closed" styles first,
      // otherwise there's no transition on enter.
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    } else {
      setVisible(false);
      const id = setTimeout(() => setMounted(false), TRANSITION_MS);
      return () => clearTimeout(id);
    }
  }, [displayState]);

  const handleTabClick = (tabId) => {
    updateOutputActiveTabIndex(tabId);
  };

  const tabInputClass = (tabId) =>
    `tab w-[10vw] text-[clamp(1rem,1.5vw,1.1rem)] hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent]  ${
      outputActiveTabIndex === tabId ? 'tab-active font-semibold bg-[#a5d6a7]' : 'bg-[#d6dbe0]'
    }`;

  // Shared content window classes
  const window1Class =
    'bg-[#f5f6f8] flex flex-col select-none min-w-[calc(100vw-166px)] h-full overflow-auto box-border';

  const window2Class =
    'bg-[#f5f6f8] select-none min-w-[calc(100vw-186px)] overflow-auto box-border';

  const SelectFactorsFirstWarning = () => {
    return (
      <div className="bg-[#f5f6f8] min-h-full pl-10 pt-10">
        <div className="flex flex-col items-center justify-center gap-2 w-150  text-balance p-12 bg-white rounded-lg shadow-md border-2 border-gray-200 ">
          <h2 className="text-2xl text-center font-semibold mb-4 text-gray-800">
            {t('Select factors for output in the "Options" tab')}
          </h2>
        </div>
      </div>
    );
  };

  if (showNotification) {
    notifyError();
  }

  const closeModal = () => {
    updateShowDocxOptions(false);
  };

  const getArrayValues = (userSelectedFactors) => {
    const headerRow = [i18n.t('Nm'), i18n.t('Statement'), i18n.t('Nm')];
    const colWidthVals = [60, 250, 60];
    const alignmentVals = ['center', 'left', 'center'];
    const pinnedVals = [true, true, true];

    for (let i = 0; i < userSelectedFactors.length; i += 1) {
      const identifier3 = userSelectedFactors[i].slice(7);
      const identifier2 = `F${identifier3} ${i18n.t('Z score')}`;
      const identifier = `F${identifier3} ${i18n.t('Rank')}`;
      headerRow.push(identifier2, identifier);
      colWidthVals.push(110, 90);
      alignmentVals.push('center', 'center');
      pinnedVals.push(false, false);
    }
    return [headerRow, colWidthVals, alignmentVals, pinnedVals];
  };

  const numFacs = userSelectedFactors.length;
  const arrayValues = getArrayValues(userSelectedFactors);

  const data = calcState((state) => state.factorScoreRanksArray);
  const currentData = ((data) => {
    const lengthCutOff = numFacs * 2 + 3;
    arrayValues[0].length = lengthCutOff;
    return [data, numFacs];
  })(data);

  const getGridColDefsFacTable = (numFacs, headerRow, pinnedVals, colWidthVals, alignmentVals) => {
    const gridColDefsFacTable = [];
    for (let i = 0; i < headerRow.length; i += 1) {
      gridColDefsFacTable.push({
        headerName: headerRow[i],
        field: headerRow[i],
        pinned: pinnedVals[i],
        editable: false,
        sortable: true,
        width: colWidthVals[i],
        cellStyle: { textAlign: alignmentVals[i] },
      });
    }
    return gridColDefsFacTable;
  };

  const gridRowDataFacTable = getGridRowDataFacTable(currentData[0], arrayValues[0]);

  function getGridRowDataFacTable(data2, headerRow) {
    if (data2 === undefined) return null;
    const data = data2.slice(5);
    const gridRowDataFacTable = [];
    for (let j = 0; j < data.length; j += 1) {
      const tempObj = {};
      tempObj.factorList = data[j][0];
      for (let k = 0; k < headerRow.length; k += 1) {
        tempObj[headerRow[k]] = data[j][k];
      }
      gridRowDataFacTable.push(tempObj);
    }
    return gridRowDataFacTable;
  }

  const gridColDefsFacTable = getGridColDefsFacTable(
    currentData[1],
    arrayValues[0],
    arrayValues[3],
    arrayValues[1],
    arrayValues[2]
  );

  const tabs = [
    {
      title: t('Options'),
      content: (
        <div className={`${window1Class} pt-5.5`}>
          {showTableDataNotSentWarning ? (
            <div className="text-[25px] pl-12.5 pt-6.5">{t('No Data Click')}</div>
          ) : (
            <>
              <div className="text-4xl">{t('Generate Results')}</div>
              <ResultsDistMethodButtons className="pt-6.25" textSize="2xl" />
              {resultsDistIdentType === 'stephensonMethod' && (
                <div className="mt-6.25">
                  <DistStateSigLevelDrop1 />
                  <DistStateSigLevelDrop2 />
                </div>
              )}
              {resultsDistIdentType === 'cohenMethod' && (
                <div className="mt-6.25">
                  <ResultsCohenButtons1 />
                  <ResultsCohenButtons2 />
                </div>
              )}
              <FactorSelectionForOutputButtons />
              <ResultsCalcOutputButton />
            </>
          )}

          <NoLoadingsFlaggedWarningModal />
          <MultipleFactorsFlaggedWarningModal />
        </div>
      ),
    },
    {
      title: t('Factors'),
      content: displayOutputTabContent ? (
        <>
          <div
            className={
              'bg-[#f5f6f8] flex select-none w-full min-w-0 overflow-hidden h-full box-border'
            }
          >
            <FactorsTable
              gridColDefsFacTable={gridColDefsFacTable}
              gridRowDataFacTable={gridRowDataFacTable}
            />
          </div>
        </>
      ) : (
        SelectFactorsFirstWarning()
      ),
    },
    {
      title: t('Characteristics'),
      content: displayOutputTabContent ? (
        <div className={window2Class}>{<OutputFactorTablesTransitionContainer />}</div>
      ) : (
        SelectFactorsFirstWarning()
      ),
    },

    {
      title: t('Distinguishing'),
      content: displayOutputTabContent ? (
        <div className={`h-full pb-2 ${window2Class}`}>{<DistinguishingStatementsList />}</div>
      ) : (
        SelectFactorsFirstWarning()
      ),
    },
    {
      title: t('Consensus'),
      content: displayOutputTabContent ? (
        <div className={`h-full pb-2 ${window2Class}`}>{<ConsensusStatementsList />}</div>
      ) : (
        SelectFactorsFirstWarning()
      ),
    },
    {
      title: t('Visualizations'),
      content: displayOutputTabContent ? (
        <div className="flex flex-col h-full min-h-0">
          <div className="flex flex-row w-full items-center border-b-2 border-gray-100 pb-5 shrink-0">
            <div className="flex flex-row w-[96%] justify-between items-center gap-5">
              <div className="text-4xl min-w-0 truncate">{t('Factor Visualizations')}</div>
              <div className="shrink-0">
                <ShowVizOptionsButton />
              </div>
            </div>
          </div>

          {/* This is the scroll container */}
          <div className="bg-[#f5f6f8] select-none w-full flex-1 min-h-0 overflow-auto box-border">
            <FactorVizOptionsDrawer
              isOpen={shouldDisplayFactorVizOptions}
              onClose={() => updateShouldDisplayFactorVizOptions(false)}
              side="right"
            >
              <RefreshFactorVizButton marginTop={50} marginBottom={50} />
              <FactorVizOptions />
              <RefreshFactorVizButton marginTop={10} marginBottom={80} />
            </FactorVizOptionsDrawer>
            <div style={{ height: 50 }} />
            <FactorVizDispatch />
          </div>
          {/* <ToastContainer transition={Zoom} autoClose={5000} /> */}
        </div>
      ) : (
        SelectFactorsFirstWarning()
      ),
    },
    {
      title: t('Save Data'),
      content: displayOutputTabContent ? (
        <div className={`h-full ${window2Class}`}>
          <DownloadResultsButtons />
          {mounted && (
            <div
              className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 p-4
      transition-opacity duration-100 ease-out
      ${visible ? 'opacity-100' : 'opacity-0'}`}
              onClick={closeModal}
              role="dialog"
              aria-modal="true"
              // aria-label={activeStep.title}
            >
              <div className="relative flex max-h-full max-w-[80rem] flex-col  overflow-hidden rounded-lg bg-white shadow-xl">
                <button
                  className="flex h-6 w-8 shrink-0 items-center self-end justify-center rounded-tr-lgmd  bg-red-500/60 hover:bg-red-500/80 text-2xl pb-1.5 font-bold text-black"
                  onClick={closeModal}
                  aria-label="Close"
                >
                  &times;
                </button>
                <div
                  className="flex flex-row bg-white p-6"
                  onClick={(event) => event.stopPropagation()}
                >
                  <DownloadDocxOptionsBox />
                  <div className="flex flex-col h-full">
                    <DocxFormatButtons />
                    <DocxIncludeDataOption />
                    <DownloadResultsAsDocx />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        SelectFactorsFirstWarning()
      ),
    },
  ];

  if (!showLoadingsTable) {
    return (
      <div className="bg-[#f5f6f8] min-h-full pl-10 pt-10">
        <div className="flex flex-col items-center justify-center gap-2 w-150  text-balance p-12 bg-white rounded-lg shadow-md border-2 border-gray-200 ">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">
            {t('No factor loadings calculated')}
          </h2>
          <div className="flex text-center text-lg text-gray-600">
            {t('Extract factors and decide the number to keep first.')}
          </div>
        </div>
      </div>
    );
  }

  if (showTableDataNotSentWarning) {
    return (
      <div className="bg-[#f5f6f8] min-h-full pl-10 pt-10">
        <div className="flex flex-col items-center justify-center gap-2 w-150  text-balance p-12 bg-white rounded-lg shadow-md border-2 border-gray-200 ">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">{t('No table data received')}</h2>
          <div className="flex text-center text-lg text-gray-600">
            {t('Send table data in section "7. Loadings".')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="
        bg-grey-button
        w-[calc(100vw-135px)]
        box-border
        h-full
        overflow-auto
        animate-fadeIn
        [&_.outputToast]:text-white
        [&_.outputToast]:font-bold
        [&_.outputToastProgress]:bg-white
        [&_.outputToastBody]:text-white
        [&_.Toastify\_\_close-button]:text-white
        text-black
      "
    >
      <div className="w-[calc(100vw-135px)] box-border h-full overflow-auto transition-[visibility,opacity] duration-500">
        <div className="tabs tabs-box flex bg-grey-button h-full rounded-none">
          <input
            type="radio"
            name="my_tabs_6"
            className={tabInputClass('tab1')}
            aria-label={tabs[0].title}
            onClick={() => handleTabClick('tab1')}
          />
          <div className="tab-content bg-[#f5f6f8] border-base-300 pl-6 pt-6">
            {tabs[0].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={tabInputClass('tab2')}
            aria-label={tabs[1].title}
            onClick={() => handleTabClick('tab2')}
          />
          <div className="tab-content bg-[#f5f6f8] border-base-300 pl-6 pt-6">
            {tabs[1].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={tabInputClass('tab3')}
            aria-label={tabs[2].title}
            onClick={() => handleTabClick('tab3')}
          />
          <div className="tab-content bg-[#f5f6f8] border-base-300 pl-6 pt-6">
            {tabs[2].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={tabInputClass('tab4')}
            aria-label={tabs[3].title}
            onClick={() => handleTabClick('tab4')}
          />
          <div className="tab-content bg-[#f5f6f8] border-base-300 pl-6 pt-6">
            {tabs[3].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={tabInputClass('tab5')}
            aria-label={tabs[4].title}
            onClick={() => handleTabClick('tab5')}
          />
          <div className="tab-content bg-[#f5f6f8] border-base-300 pl-6 pt-6">
            {tabs[4].content}
          </div>
          <input
            type="radio"
            name="my_tabs_6"
            className={tabInputClass('tab6')}
            aria-label={tabs[5].title}
            onClick={() => handleTabClick('tab6')}
          />
          <div className="tab-content bg-[#f5f6f8] border-base-300 pl-6 pt-6">
            {tabs[5].content}
          </div>
          <input
            type="radio"
            name="my_tabs_6"
            className={tabInputClass('tab7')}
            aria-label={tabs[6].title}
            onClick={() => handleTabClick('tab7')}
          />
          <div className="tab-content bg-[#f5f6f8] border-base-300 pl-6 pt-6">
            {tabs[6].content}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Output;
