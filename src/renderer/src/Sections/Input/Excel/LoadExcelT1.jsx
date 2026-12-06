import { useTranslation } from 'react-i18next';

import inputState from '../../GlobalState/inputState';
import appState from '../../GlobalState/appState';
import coreState from '../../GlobalState/coreState';

import revertLoadButtonsColors from '../DemoData/revertLoadButtonsColors';
import throwDataAlreadyLoadedInputErrorModal from '../ErrorChecking/throwDataAlreadyLoadedInputErrorModal';
import NewLoadButton from '../../../Utils/NewLoadButton';
import parseExcelType1 from './parseExcelType1';

const LoadExcelT1 = () => {
  const { t } = useTranslation();
  const isLoadExcelT1ButtonGreen = inputState((state) => state.isLoadExcelT1ButtonGreen);
  const isDataAlreadyLoaded = inputState((state) => state.isDataAlreadyLoaded);
  const sortsLoaded = inputState((state) => state.sortsLoaded);
  const numQsorts = coreState((state) => state.numQsorts);

  let buttonText = t('Load Type 1 XLSX File');
  let hideSvg = false;
  if (isLoadExcelT1ButtonGreen && sortsLoaded) {
    buttonText = `${t('Data Loaded')}: ${numQsorts} ${t('participants')}`;
    hideSvg = true;
  }

  const updateErrorMessage = inputState((state) => state.updateErrorMessage);
  const updateExtendedErrorMessage = inputState((state) => state.updateExtendedErrorMessage);
  const updateErrorStackTrace = inputState((state) => state.updateErrorStackTrace);
  const updateShowErrorMessageBar = inputState((state) => state.updateShowErrorMessageBar);
  const updateColorDataButton = appState((state) => state.updateColorDataButton);
  const updateColorImportButton = appState((state) => state.updateColorImportButton);

  const handleClick = async () => {
    // check to see if data loaded and correlations started - true ==> throw error
    if (isDataAlreadyLoaded) {
      throwDataAlreadyLoadedInputErrorModal();
    } else {
      try {
        const excelData = await window.electronAPI.openExcelFile();
        if (!excelData) return; // user cancelled the dialog
        parseExcelType1(excelData);
        revertLoadButtonsColors('excelT1');
        updateColorDataButton('bg-orange-button');
        updateColorImportButton('bg-primary-button');
      } catch (error) {
        // catch unknown input error
        console.error('Error loading Excel Type 1 file:', error);
        updateErrorMessage(t('There was an unexpected XLSX data input error'));
        updateExtendedErrorMessage(t('Check the format of the file and try again'));
        updateErrorStackTrace(t('no stack trace available'));
        updateShowErrorMessageBar(true);
      }
    }
  };

  return (
    <NewLoadButton
      className={`${isLoadExcelT1ButtonGreen && sortsLoaded ? 'bg-primary-button' : 'bg-grey-button'}`}
      onClick={handleClick}
    >
      <div
        id="ExcelT1LineContainer"
        className="flex flex-row justify-center items-center h-full w-full gap-3"
      >
        {hideSvg ? null : (
          <svg
            id="ExcelT1SvgContainer"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            className="rotate-180 h-[17px] w-[17px] fill-current"
          >
            <path d="M13 8V2H7v6H2l8 8 8-8h-5zM0 18h20v2H0v-2z" />
          </svg>
        )}
        <div className="font-sans text-sm font-semibold">{buttonText}</div>
      </div>
    </NewLoadButton>
  );
};

export default LoadExcelT1;
