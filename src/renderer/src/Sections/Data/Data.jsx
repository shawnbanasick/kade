import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import coreState from '../GlobalState/coreState';
import inputState from '../GlobalState/inputState';

import StatementsList from './StatementsList';
import QsortsPatternList from './QsortsPatternList';
import ParticipantsQsortsGrid from './ParticipantQsortsGrid';
import UnforcedSortsDisplay from './UnforcedSortsDisplay';
import calcPatternArray from './calcPatternArray';
import DownloadDatabookButton from './Databook/DownloadDatabookButton';
import DisplayDataSortsGridButton from './DisplayDataSortsGridButton';
import DisplayDataQsortsButton from './DisplayDataQsortsButton';
import DisplayDataListButton from './DisplayDataListButton';
import generateDisplaySortMaps from './Databook/generateDisplaySortMaps';
import dataDisplayState from '../GlobalState/dataDisplayState';
import QsortsListView from './QsortsListView';
import SortsDisplayList from './SortsDisplayList';

import StaFileButton from './ExportSTA';
import DatFileButton from './ExportDAT';
import ExportZipData from './ExportZipData';

/* -------------------------------------------------------------------------- */
/*  Panels                                                                    */
/*  Defined at module scope so React keeps the same component type between    */
/*  renders. That preserves DOM and scroll position when store values change. */
/*  Each panel reads only the state it needs.                                 */
/* -------------------------------------------------------------------------- */

const InfoPanel = () => {
  const { t } = useTranslation();
  const projectName = coreState((state) => state.projectName);
  const numQsorts = coreState((state) => state.numQsorts);
  const numStatements = coreState((state) => state.numStatements);
  const multiplierArray = coreState((state) => state.multiplierArray);
  const texts = useMemo(() => calcPatternArray([...multiplierArray]), [multiplierArray]);
  const showExportButtons = inputState((state) => state.showExportButtons);

  return (
    <div className="flex flex-col pt-3 pb-10 overflow-y-auto h-full min-h-0  bg-[#f5f6f8]">
      <div className="text-4xl pb-10">{t('Project Information')}</div>
      <section className="mb-8 pl-6 space-y-2">
        <h2 className="text-2xl font-semibold">
          {t('Project Name')}: <span className="font-normal">{projectName}</span>
        </h2>
        <h2 className="text-2xl font-semibold">
          {t('Participants')}: <span className="font-normal">{numQsorts}</span>
        </h2>
        <h2 className="text-2xl font-semibold">
          {t('Number of Statements')}: <span className="font-normal">{numStatements}</span>
        </h2>
        <div className="flex flex-col mt-2">
          <div className="text-2xl font-semibold mb-2">{t('Q Sort Grid Pattern:')}</div>
          <section className="mb-8 space-y-2 pl-6">
            <QsortsPatternList texts={texts} />
          </section>
        </div>
        <div className="flex flex-row flex-wrap w-4/5 items-center justify-between gap-4">
          <DownloadDatabookButton />
        </div>
        {showExportButtons ? null : (
          <div className="flex flex-row flex-wrap items-center text-center gap-4">
            <div className="ml-60! text-[clamp(1.3rem,1.1vw,1.8rem)] font-bold self-center">
              {t('Please verify Q Sorts first')}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

// min-h-0 lets the flex child shrink below its content height so overflow-y-auto can engage.
const StatementsPanel = () => {
  const { t } = useTranslation();
  const statements = coreState((state) => state.statements);

  return (
    <div className="flex flex-col h-full min-h-0 p-4 pr-0 pt-0">
      <div className="text-4xl mt-4  ml-1 shrink-0 pb-5 border-b-2 border-gray-200">
        {t('Statements')}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto pb-12 py-4">
        <StatementsList statements={statements} />
      </div>
    </div>
  );
};

const SortsPanel = () => {
  const { t } = useTranslation();
  const mainDataObject = coreState((state) => state.mainDataObject);
  const statements = coreState((state) => state.statements);
  const qSortPattern = coreState((state) => state.qSortPattern);
  const multiplierArray = coreState((state) => state.multiplierArray);
  const showQsortsSpreadsheet = dataDisplayState((state) => state.showQsortsSpreadsheet);
  const showQsorts = dataDisplayState((state) => state.showQsorts);
  const showQsortsList = dataDisplayState((state) => state.showQsortsList);

  // Expensive: only recompute when the underlying data changes.
  const [sortsDisplayText, respondentNames, numUnforcedParts] = useMemo(() => {
    const statementNumArray = statements.map((_, index) => index + 1);
    return generateDisplaySortMaps(
      qSortPattern,
      mainDataObject,
      statementNumArray,
      multiplierArray
    );
  }, [qSortPattern, mainDataObject, statements, multiplierArray]);

  return (
    <div className="flex flex-col h-full min-h-0 pr-0 pt-0">
      <div className="flex flex-col gap-2 max-w-[85vw] justify-between mb-1 items-center flex-wrap shrink-0">
        <div className="text-4xl mt-8 mb-2 ml-1 w-full">{t('Participant Q Sorts')}</div>
        <div className="flex flex-row justify-start items-center gap-18 w-full">
          <div className="flex flex-row items-center gap-4">
            <div className="text-[clamp(1.5rem,1.5vw,1.8rem)]">{t('Display Q sorts as')}</div>
            <DisplayDataListButton />
            <DisplayDataQsortsButton />
            <DisplayDataSortsGridButton />
          </div>
          <UnforcedSortsDisplay number={numUnforcedParts} display={numUnforcedParts === 0} />
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <section className="h-full overflow-y-auto">
          {showQsortsSpreadsheet && <ParticipantsQsortsGrid data={mainDataObject} />}
          {showQsorts && (
            <div>
              <SortsDisplayList
                sortsDisplayText={sortsDisplayText}
                respondentNames={respondentNames}
              />
            </div>
          )}
          {showQsortsList && (
            <QsortsListView
              mainDataObject={mainDataObject}
              statements={statements}
              multiplierArray={multiplierArray}
            />
          )}
        </section>
      </div>
    </div>
  );
};

const DownloadsPanel = () => {
  const { t } = useTranslation();
  const showExportButtons = inputState((state) => state.showExportButtons);

  return (
    <section className="py-3 pb-12 overflow-y-auto h-full min-h-0">
      {showExportButtons ? (
        <>
          <div className="text-4xl mb-18 ml-1">{t('Data Exports')}</div>
          <div className="flex flex-row flex-wrap w-4/5 items-center justify-between gap-18">
            <div className="flex flex-row flex-wrap w-4/5 items-center justify-between gap-4">
              <div className="flex flex-row gap-4 mt-1">
                <div className="text-[clamp(1.3rem,1.5vw,1.8rem)] self-center">
                  {t('KADE Zip File:')}
                </div>
                <div className="flex flex-row gap-4 mt-1">
                  <ExportZipData />
                </div>
              </div>
            </div>
            <div className="flex flex-row flex-wrap w-4/5 items-center justify-between gap-4">
              <div className="flex flex-row gap-4 mt-1">
                <div className="text-[clamp(1.3rem,1.5vw,1.8rem)] self-center">
                  {t('PQMethod Data Files:')}
                </div>
                <div className="flex flex-row gap-4 mt-1">
                  <StaFileButton />
                  <DatFileButton />
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-row flex-wrap items-center text-center gap-4">
          <div className="text-[clamp(1.3rem,1.5vw,1.8rem)] ml-12! self-center">
            {t('Please verify Q Sorts to enable exports')}
          </div>
        </div>
      )}
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  Data (tab shell)                                                          */
/* -------------------------------------------------------------------------- */

const TAB_BASE =
  'tab basis-[12vw] text-[clamp(1rem,1.5vw,1.1rem)] hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent]';

// Bounded height + overflow-hidden so each panel's inner scroller takes over.
// Adjust 2.5rem to match your tab bar height.
const CONTENT_BASE =
  'tab-content bg-base-100 border-base-300 pl-6 pt-6 h-[calc(100%-2.5rem)] min-h-0 overflow-hidden bg-[#f5f6f8]!';

const Data = () => {
  const { t } = useTranslation();

  const areQsortsLoaded = inputState((state) => state.areQsortsLoaded);
  const isQsortPatternLoaded = inputState((state) => state.isQsortPatternLoaded);
  const areQsortsVerified = inputState((state) => state.areQsortsVerified);
  const dataActiveTab = dataDisplayState((state) => state.dataActiveTab);
  const updateDataActiveTab = dataDisplayState((state) => state.updateDataActiveTab);

  const tabs = [
    { id: 'tab1', title: t('Information'), Panel: InfoPanel },
    { id: 'tab2', title: t('Statements'), Panel: StatementsPanel },
    { id: 'tab3', title: t('Q Sorts'), Panel: SortsPanel, needsVerification: true },
    { id: 'tab4', title: t('Data Export'), Panel: DownloadsPanel },
  ];

  const tabColor = ({ id, needsVerification }) => {
    if (needsVerification && !areQsortsVerified) return 'bg-orange-button';
    return dataActiveTab === id
      ? 'tab-active bg-primary-button text-black font-semibold'
      : 'bg-grey-button';
  };

  // todo - also require "areStatementsLoaded" so Data is inaccessible until all three are loaded
  if (!(areQsortsLoaded && isQsortPatternLoaded)) {
    return (
      <div className="bg-[#f5f6f8] min-h-full pl-10 pt-10">
        <div className="flex flex-col items-center justify-center gap-2 w-150  text-balance p-12 bg-white rounded-lg shadow-md border-2 border-gray-200 ">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">{t('No data loaded')}</h2>
          <div className="flex text-center text-lg text-gray-600">
            {t(
              'Confirm that the statements, Q sorts, and the Q sort pattern have all been entered correctly'
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="box-border h-full text-black text-[clamp(1rem,1.5vw,1.1rem)]">
      <div className="tabs tabs-box flex bg-grey-button h-full rounded-none">
        {tabs.map((tab) => (
          <React.Fragment key={tab.id}>
            <input
              type="radio"
              name="data_tabs"
              className={`${TAB_BASE} ${tabColor(tab)}`}
              aria-label={tab.title}
              checked={dataActiveTab === tab.id}
              onChange={() => updateDataActiveTab(tab.id)}
            />
            <div className={CONTENT_BASE}>
              <tab.Panel />
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default Data;
