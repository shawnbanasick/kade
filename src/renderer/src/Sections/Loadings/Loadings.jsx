import { useTranslation } from 'react-i18next';

import loadingState from '../GlobalState/loadingState';

import LoadingsTableTransitionContainer from './LoadingsTableTransitionContainer';

const Loadings = () => {
  const { t } = useTranslation();
  const showLoadingsTable = loadingState((state) => state.showLoadingsTable);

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

  return (
    <div className="flex border-4 h-full border-t-18 border-grey-button overflow-auto p-1.25 pt-7.5 px-2.5 visible animate-fadeIn transition-[visibility] duration-500 font-[Helvetica,sans-serif] text-[18px] bg-[#f5f6f8]! w-[calc(100vw-135px)] select-none text-black">
      <LoadingsTableTransitionContainer />
    </div>
  );
};

export default Loadings;
