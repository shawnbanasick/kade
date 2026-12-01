import { useTranslation } from 'react-i18next';
import i18n from 'i18next';

import inputState from '../../GlobalState/inputState';
import appState from '../../GlobalState/appState';

import uploadBuzzwordData from './uploadBuzzwordData';
import revertLoadButtonsColors from './revertLoadButtonsColors';
import NewLoadButton from '../../../Utils/NewLoadButton';

const LoadBuzzwordData = () => {
  const { t } = useTranslation();

  const message1 = i18n.t('Data are already loaded click Clear Project to restart');
  const message2 = i18n.t('Data have already been loaded and the analysis has started');
  const message3 = i18n.t('To clear this analysis and restart the application');
  const message4 = i18n.t('click the Clear Project button near the bottom of the navigation panel');
  const message5 = i18n.t('no stack trace available');

  const isLoadBuzzwordsButtonGreen = inputState((state) => state.isLoadBuzzwordsButtonGreen);
  const isDataAlreadyLoaded = inputState((state) => state.isDataAlreadyLoaded);

  const buttonText = isLoadBuzzwordsButtonGreen ? t('Data Loaded') : t('Load Buzzwords');

  const updateErrorMessage = inputState((state) => state.updateErrorMessage);
  const updateExtendedErrorMessage = inputState((state) => state.updateExtendedErrorMessage);
  const updateErrorStackTrace = inputState((state) => state.updateErrorStackTrace);
  const updateShowErrorMessageBar = inputState((state) => state.updateShowErrorMessageBar);

  const updateNotifyDataUploadSuccess = inputState((state) => state.updateNotifyDataUploadSuccess);
  const updateAreStatementsLoaded = inputState((state) => state.updateAreStatementsLoaded);
  const updateAreQsortsLoaded = inputState((state) => state.updateAreQsortsLoaded);
  const updateIsInputButtonGreen = appState((state) => state.updateIsInputButtonGreen);
  const updateIsDataButtonGreen = appState((state) => state.updateIsDataButtonGreen);
  const updateIsDataAlreadyLoaded = inputState((state) => state.updateIsDataAlreadyLoaded);
  const updateIsLoadBuzzwordsButtonGreen = inputState(
    (state) => state.updateIsLoadBuzzwordsButtonGreen
  );
  const updateColorDataButton = appState((state) => state.updateColorDataButton);

  const handleClick = () => {
    if (isDataAlreadyLoaded) {
      updateErrorMessage(message1);
      updateExtendedErrorMessage(`${message2}${message3}${message4}`);
      updateErrorStackTrace(message5);
      updateShowErrorMessageBar(true);
    } else {
      uploadBuzzwordData();
      revertLoadButtonsColors();
      updateIsLoadBuzzwordsButtonGreen(true);
      updateNotifyDataUploadSuccess(true);
      updateAreStatementsLoaded(true);
      updateAreQsortsLoaded(true);
      updateIsInputButtonGreen(true);
      updateIsDataButtonGreen(true);
      updateColorDataButton('bg-orange-button');
      updateIsDataAlreadyLoaded(true);
    }
  };

  return (
    <NewLoadButton
      id="buzzwordButton"
      className={`${isLoadBuzzwordsButtonGreen ? 'bg-primary-button' : 'bg-grey-button'}`}
      onClick={handleClick}
    >
      <div className="flex flex-row justify-center items-center h-full w-full gap-3">
        {isLoadBuzzwordsButtonGreen ? null : (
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

export default LoadBuzzwordData;
