import { useTranslation } from 'react-i18next';

import coreState from '../../GlobalState/coreState';
import appState from '../../GlobalState/appState';
import inputState from '../../GlobalState/inputState';

import revertLoadButtonsColors from '../DemoData/revertLoadButtonsColors';
import numStatementsMatchErrorModal from '../ErrorChecking/numStatementsMatchErrorModal';
import NewLoadButton from '../../../Utils/NewLoadButton';

const LoadPQMethodStaFile = () => {
  const { t } = useTranslation();
  // getState
  const areQsortsLoaded = inputState((state) => state.areQsortsLoaded);
  const qSortPattern = coreState((state) => state.qSortPattern);
  const isLoadPqmethodTextButtonButtonGreen = inputState(
    (state) => state.isLoadPqmethodTextButtonButtonGreen
  );
  const numStatements = coreState((state) => state.numStatements) || 0;

  const buttonText = isLoadPqmethodTextButtonButtonGreen
    ? `${numStatements} ${t('statements loaded')}`
    : t('Load STA File');

  let hideSvg = false;
  if (isLoadPqmethodTextButtonButtonGreen && numStatements > 0) {
    hideSvg = true;
  }

  const updateStatements = coreState((state) => state.updateStatements);
  const updateNotifyDataUploadSuccess = inputState((state) => state.updateNotifyDataUploadSuccess);
  const updateStatementsLoaded = inputState((state) => state.updateStatementsLoaded);
  const updateIsLoadPqmethodTextButtonButtonGreen = inputState(
    (state) => state.updateIsLoadPqmethodTextButtonButtonGreen
  );
  const updateIsInputButtonGreen = appState((state) => state.updateIsInputButtonGreen);
  const updateIsDataButtonGreen = appState((state) => state.updateIsDataButtonGreen);
  const updateAreStatementsLoaded = inputState((state) => state.updateAreStatementsLoaded);
  const updateColorDataButton = appState((state) => state.updateColorDataButton);

  const processBlob = (data) => {
    let isNoError = true;

    // split into lines
    const lines = data.split(/[\r\n]+/g);
    // remove empty strings
    const lines2 = lines.filter((e) => e === 0 || e);

    // getState
    if (areQsortsLoaded) {
      if (qSortPattern.length !== lines2.length) {
        isNoError = false;
        numStatementsMatchErrorModal();
      } else {
        updateStatementsLoaded(true);
      }
    }

    if (isNoError) {
      revertLoadButtonsColors('pqmethod');
      // update state
      updateStatements(lines2);
      updateIsLoadPqmethodTextButtonButtonGreen(true);
      updateStatementsLoaded(true);
      updateAreStatementsLoaded(true);

      if (areQsortsLoaded) {
        updateColorDataButton('bg-orange-button');
      }
      updateNotifyDataUploadSuccess(areQsortsLoaded);
      updateIsInputButtonGreen(areQsortsLoaded);
      updateIsDataButtonGreen(areQsortsLoaded);
    }
  };

  const handleClick = async () => {
    await window.electronAPI.openStaFile();
    window.bridge.staData((event, staData) => {
      processBlob(staData);
    });
  };

  return (
    <NewLoadButton
      onClick={() => handleClick()}
      className={`${isLoadPqmethodTextButtonButtonGreen ? 'bg-primary-button' : 'bg-grey-button'}`}
    >
      <div
        id="PQMethodStaLineContainer"
        className="flex flex-row justify-center items-center h-full w-full gap-3"
      >
        <svg
          id="PQMethodStaSvgContainer"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          className="rotate-180 h-[17px] w-[17px] fill-current"
          style={{ display: hideSvg ? 'none' : 'block' }}
        >
          <path d="M13 8V2H7v6H2l8 8 8-8h-5zM0 18h20v2H0v-2z" />
        </svg>
        <div className="font-sans text-lg font-bold">{buttonText}</div>
      </div>
    </NewLoadButton>
  );
};

export default LoadPQMethodStaFile;
