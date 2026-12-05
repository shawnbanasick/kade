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
      <div className="bg-[#f5f6f8] min-h-full pl-10 pt-10">
        <div className="flex flex-col items-center justify-center gap-2 w-150  text-balance p-12 bg-white rounded-lg shadow-md border-2 border-gray-200 ">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">{t('No factor data available')}</h2>
          <div className="flex text-center text-lg text-gray-600">
            {t('Please check your data or settings')}
          </div>
        </div>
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
