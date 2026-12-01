import { useTranslation } from 'react-i18next';
import i18n from 'i18next';

import inputState from '../../GlobalState/inputState';
import appState from '../../GlobalState/appState';

import uploadLipsetData from './uploadLipsetData';
import NewLoadButton from '../../../Utils/NewLoadButton';

const LoadLipsetData = () => {
  const { t } = useTranslation();

  // input state
  const isLoadLipsetButtonGreen = inputState((state) => state.isLoadLipsetButtonGreen);
  const isDataAlreadyLoaded = inputState((state) => state.isDataAlreadyLoaded);

  const buttonText = isLoadLipsetButtonGreen ? t('Data Loaded') : t('Load Lipset');

  const updateIsLoadLipsetButtonGreen = inputState((state) => state.updateIsLoadLipsetButtonGreen);
  const updateIsDataAlreadyLoaded = inputState((state) => state.updateIsDataAlreadyLoaded);
  const updateNotifyDataUploadSuccess = inputState((state) => state.updateNotifyDataUploadSuccess);
  const updateShowErrorMessageBar = inputState((state) => state.updateShowErrorMessageBar);
  const updateErrorMessage = inputState((state) => state.updateErrorMessage);
  const updateExtendedErrorMessage = inputState((state) => state.updateExtendedErrorMessage);
  const updateErrorStackTrace = inputState((state) => state.updateErrorStackTrace);
  const updateColorDataButton = appState((state) => state.updateColorDataButton);

  // app state
  const updateIsInputButtonGreen = appState((state) => state.updateIsInputButtonGreen);
  const updateIsDataButtonGreen = appState((state) => state.updateIsDataButtonGreen);

  const handleClick = () => {
    const trans1 = i18n.t('Data have already been loaded and the analysis has started');
    const trans2 = i18n.t('To clear this analysis and restart the application');
    const trans3 = i18n.t('click the Clear Project button near the bottom of the navigation panel');

    if (isDataAlreadyLoaded) {
      // state updates to indicate error
      updateShowErrorMessageBar(true);
      updateErrorMessage(i18n.t('Data are already loaded click Clear Project to restart'));
      updateExtendedErrorMessage(`${trans1}. ${trans2}, ${trans3}.`);
      updateErrorStackTrace(i18n.t('no stack trace available'));
    } else {
      // upload data
      uploadLipsetData();
      // state updates to indicate success
      updateIsLoadLipsetButtonGreen(true);
      updateIsDataAlreadyLoaded(true);
      updateNotifyDataUploadSuccess(true);
      updateIsInputButtonGreen(true);
      updateIsDataButtonGreen(true);
      updateColorDataButton('bg-orange-button');
    }
  };

  return (
    <NewLoadButton
      id="lipsetButton"
      className={`${isLoadLipsetButtonGreen ? 'bg-primary-button' : 'bg-grey-button'}`}
      onClick={handleClick}
    >
      <div className="flex flex-row justify-center items-center h-full w-full gap-3">
        {isLoadLipsetButtonGreen ? null : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            className="rotate-180 h-[17px] w-[17px] fill-current"
          >
            <path d="M13 8V2H7v6H2l8 8 8-8h-5zM0 18h20v2H0v-2z" />
          </svg>
        )}
        <div className="font-sans text-lg font-bold">{buttonText}</div>
      </div>
    </NewLoadButton>
  );
};

export default LoadLipsetData;
