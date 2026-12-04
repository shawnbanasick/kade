import GeneralButton from '../../Utils/GeneralButton';
import appState from '../GlobalState/appState';
import { useTranslation } from 'react-i18next';
import inputState from '../GlobalState/inputState';
import calcMaxRespondentNameLength from '../Correlations/calcMaxRespondentNameLength';
import mainCorrCalcs from '../Correlations/correlationsLogic/mainCorrCalcs';
import structureDispatch from '../Structure/structureDispatch';
import coreState from '../GlobalState/coreState';

const UnforcedSortsDisplayButton = (props) => {
  const { t } = useTranslation();

  const updateAreQsortsVerified = inputState((state) => state.updateAreQsortsVerified);
  const updateIsDataButtonGreen = appState((state) => state.updateIsDataButtonGreen);
  const updateHasDataBeenConfirmed = appState((state) => state.updateHasDataBeenConfirmed);
  const updateShowExportButtons = inputState((state) => state.updateShowExportButtons);
  const updateIsForcedQsortPattern = inputState((state) => state.updateIsForcedQsortPattern);

  const updateColorDataButton = appState((state) => state.updateColorDataButton);
  const areQsortsVerified = inputState((state) => state.areQsortsVerified);
  // correlation related
  const respondentNames = coreState((state) => state.respondentNames);
  const mainDataObject = coreState((state) => state.mainDataObject);

  const handleOnClick = async () => {
    updateAreQsortsVerified(true);
    updateHasDataBeenConfirmed(true);
    updateColorDataButton('bg-primary-button');
    updateShowExportButtons(true);
    updateIsForcedQsortPattern(true);
    // calculate correlations
    calcMaxRespondentNameLength(respondentNames);
    const rawSortsArray = mainDataObject.map((item) => item.rawSort);
    mainCorrCalcs(respondentNames, rawSortsArray);
    await structureDispatch();
  };
  const handleOnClick2 = async () => {
    updateAreQsortsVerified(true);
    updateColorDataButton('bg-primary-button');
    updateHasDataBeenConfirmed(true);
    updateShowExportButtons(true);
    updateIsForcedQsortPattern(false);
    // calculate correlations
    calcMaxRespondentNameLength(respondentNames);
    const rawSortsArray = mainDataObject.map((item) => item.rawSort);
    mainCorrCalcs(respondentNames, rawSortsArray);
    await structureDispatch();
  };

  if (props.number === 0) {
    return (
      <GeneralButton
        onClick={handleOnClick}
        className={
          areQsortsVerified
            ? 'bg-primary-button h-[30px] w-[270px] text-[clamp(1.3rem,1.3vw,1.8rem)] flex items-center'
            : 'bg-[orange] h-[30px] w-[270px] text-[clamp(1.3rem,1.3vw,1.8rem)]  flex items-center'
        }
      >
        <div
          className={`text-[clamp(0.5rem,1.2vw,1rem)] ${areQsortsVerified ? '' : 'font-semibold'} text-center leading-tight`}
        >{`${areQsortsVerified ? t('Sorts Verified') : t('Click after Verifying Q Sorts')}`}</div>
      </GeneralButton>
    );
  } else {
    return (
      <div className="flex flex-row gap-4">
        <GeneralButton
          onClick={handleOnClick2}
          className={
            areQsortsVerified
              ? 'bg-primary-button h-[30px] w-[270px] text-[1.2rem] flex items-center'
              : 'bg-[orange] h-[30px] w-[270px] text-[1.2rem] flex items-center'
          }
        >
          <div className="text-[clamp(0.5rem,1.4vw,1rem)] pt-0.5 font-bold text-center leading-tight">
            {`${areQsortsVerified ? t('Sorts Verified') : t('Click after Verifying Q Sorts')}`}
          </div>
        </GeneralButton>
        <div className="flex flex-row items-center ml-2 text-xl bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 px-2 rounded-md">
          {t('Unforced Q sorts')}:{` ${props.number}`}
        </div>
      </div>
    );
  }
};

export default UnforcedSortsDisplayButton;
