import i18n from 'i18next';
import { useTranslation } from 'react-i18next';

import inputState from '../../GlobalState/inputState.js';
import appState from '../../GlobalState/appState';

import uploadMotivationalData from './uploadMotivationalData';
import revertLoadButtonsColors from './revertLoadButtonsColors';
import NewLoadButton from '../../../Utils/NewLoadButton';

const LoadMotivationalData = () => {
  const { t } = useTranslation();
  const isLoadMotivationalButtonGreen = inputState((state) => state.isLoadMotivationalButtonGreen);
  const isDataAlreadyLoaded = inputState((state) => state.isDataAlreadyLoaded);

  const trans1 = i18n.t('Data have already been loaded and the analysis has started');
  const trans2 = i18n.t('To clear this analysis and restart the application');
  const trans3 = i18n.t('click the Clear Project button near the bottom of the navigation panel');

  const updateShowErrorMessageBar = inputState((state) => state.updateShowErrorMessageBar);
  const updateErrorMessage = inputState((state) => state.updateErrorMessage);
  const updateExtendedErrorMessage = inputState((state) => state.updateExtendedErrorMessage);
  const updateErrorStackTrace = inputState((state) => state.updateErrorStackTrace);
  const updateIsLoadMotivationalButtonGreen = inputState(
    (state) => state.updateIsLoadMotivationalButtonGreen
  );
  const updateNotifyDataUploadSuccess = inputState((state) => state.updateNotifyDataUploadSuccess);
  const updateAreStatementsLoaded = inputState((state) => state.updateAreStatementsLoaded);
  const updateAreQsortsLoaded = inputState((state) => state.updateAreQsortsLoaded);
  const updateIsInputButtonGreen = appState((state) => state.updateIsInputButtonGreen);
  const updateIsDataButtonGreen = appState((state) => state.updateIsDataButtonGreen);
  const updateIsDataAlreadyLoaded = inputState((state) => state.updateIsDataAlreadyLoaded);
  const updateColorDataButton = appState((state) => state.updateColorDataButton);

  const buttonText = isLoadMotivationalButtonGreen ? t('Data Loaded') : t('Load Motivational');

  const handleClick = () => {
    if (isDataAlreadyLoaded) {
      updateShowErrorMessageBar(true);
      updateErrorMessage(i18n.t('Data are already loaded click Clear Project to restart'));
      updateExtendedErrorMessage(`${trans1}. ${trans2}, ${trans3}.`);
      updateErrorStackTrace(i18n.t('no stack trace available'));
    } else {
      uploadMotivationalData();
      revertLoadButtonsColors();

      updateNotifyDataUploadSuccess(true);
      updateAreStatementsLoaded(true);
      updateAreQsortsLoaded(true);
      updateIsInputButtonGreen(true);
      updateIsDataButtonGreen(true);
      updateIsDataAlreadyLoaded(true);
      updateIsLoadMotivationalButtonGreen(true);
      updateColorDataButton('bg-orange-button');
    }
  };

  return (
    <div>
      <NewLoadButton
        id="motivationalButton"
        className={`${isLoadMotivationalButtonGreen ? 'bg-primary-button' : 'bg-grey-button'}`}
        floated="right"
        onClick={handleClick}
      >
        <div className="flex flex-row justify-center items-center h-full w-full gap-3">
          {isLoadMotivationalButtonGreen ? null : (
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
    </div>
  );
};

export default LoadMotivationalData;
