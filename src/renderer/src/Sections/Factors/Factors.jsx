import ErrorNotification from '../Input/ErrorChecking/ErrorNotification';
import TypeOfAnalysisTransitionContainer from './TypeOfAnalysisTransitionContainer';
import UnrotatedFactorsTransitionContainer from './UnrotatedFactorsTransitionContainer';
import CentroidSelection from './CentroidSelection';
import SelectNumberOfCentroidFactorsButtons from './SelectNumberOfCentroidFactorsButtons';
import UseHorstAutoStop from './factorSelection/UseHorstAutoStop';
import { useTranslation } from 'react-i18next';
import InputHorstCutoffs from './factorSelection/InputHorstCutoffs';
import HeywoodCaseNotification from './factorSelection/HeywoodCaseNotification';
import InputHorstCutoffsNoLimit from './factorSelection/InputHorstCutoffsNoLimit';
import correlationState from '../GlobalState/correlationState';
import factorState from '../GlobalState/factorState';

const Factors = () => {
  const { t } = useTranslation();

  const showCentroidError = factorState((state) => state.showCentroidError);
  const showCorrelationMatrix = correlationState((state) => state.showCorrelationMatrix);

  if (!showCorrelationMatrix) {
    return (
      <div className="flex flex-col w-150 m-5 bg-[#f5f6f8] border-2 border-gray-100 rounded-lg shadow-lg p-6 items-center justify-center gap-2">
        <div className="text-lg text-gray-800 font-semibold">{t('No factor data available')}</div>
        <div className="text-sm text-gray-800">{t('Please check your data or settings.')}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col  border-5 border-t-18 border-grey-button w-full h-full text-black  p-1 pl-6 pt-3.75 px-1.75 pr-0 font-[Helvetica,sans-serif] text-[18px] bg-[#f5f6f8] box-border select-none animate-fadeIn">
      <div className="text-4xl mb-6">{t('Factor Extraction Header')}</div>
      <TypeOfAnalysisTransitionContainer />
      <div className="flex flex-col overflow-auto">
        <CentroidSelection />
        <UseHorstAutoStop />
        <InputHorstCutoffsNoLimit />
        <SelectNumberOfCentroidFactorsButtons />
        <InputHorstCutoffs />
        <HeywoodCaseNotification />
        <UnrotatedFactorsTransitionContainer />
        {showCentroidError ? <ErrorNotification /> : null}
      </div>
    </div>
  );
};

export default Factors;
