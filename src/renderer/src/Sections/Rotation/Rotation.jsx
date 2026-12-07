import { useTranslation } from 'react-i18next';

import rotationState from '../GlobalState/rotationState';

import FactorsKeptNotification from './FactorKeepSelection/FactorsKeptNotification';
import FireVarimaxButton from './RotationButtons/FireVarimaxButton';
import InitializeJudgementalButton from './RotationButtons/InitializeJudgmentalButton';
import FactorSelectButtons from './FactorKeepSelection/FactorSelectButtons';
import FactorSelectButtonModal from './FactorKeepSelection/FactorSelectButtonModal';
import VarimaxHeywoodWarning from './RotationButtons/VarimaxHeywoodWarning';
import JudgementalTitleDiv from './JudgementalRotation/plot/JudgementalTitleDiv';

const Rotation = () => {
  const { t } = useTranslation();

  const optionsTrans = t('Options');
  const varimaxTrans = t('Varimax');
  const judgmentalTrans = t('Judgmental');
  const numberFactorsKeepTrans = t('Select the number of factors to keep for rotation');
  const extractFactorsFirstTrans = t('No factors have been extracted.');
  const extractFactorsFirstTrans2 = t('Extract factors first.');
  const updateRotationActiveTabIndex = rotationState((state) => state.updateRotationActiveTabIndex);
  const rotationActiveTabIndex = rotationState((state) => state.rotationActiveTabIndex);
  const showKeepFacForRotButton = rotationState((state) => state.showKeepFacForRotButton);

  // Handler for tab clicks
  const handleTabClick = (tabId) => {
    updateRotationActiveTabIndex(tabId);
  };

  const tabs = [
    {
      title: optionsTrans,
      content: (
        <div className="bg-[#f5f6f8] overflow-auto p-1.25 box-border h-full select-none">
          <div className="text-4xl mb-6">{t('Rotation Options')}</div>
          <div className="mr-5 mt-2.5 text-[22px]">{numberFactorsKeepTrans}:</div>
          <div className="flex flex-row">
            <FactorSelectButtons />
            <FactorSelectButtonModal />
          </div>
          <FactorsKeptNotification />
        </div>
      ),
    },
    {
      title: varimaxTrans,
      content: (
        <div>
          <div className="bg-[#f5f6f8] overflow-auto p-1.25 box-border h-full select-none">
            <FireVarimaxButton />
            <VarimaxHeywoodWarning />
          </div>
        </div>
      ),
    },
    {
      title: judgmentalTrans,
      content: (
        <div>
          <div className="text-4xl mt-6 mb-3">{t('Judgmental Rotation')}</div>
          <div className="bg-[#f5f6f8] overflow-auto h-full">
            <InitializeJudgementalButton />
            <JudgementalTitleDiv />
          </div>
        </div>
      ),
    },
  ];

  if (!showKeepFacForRotButton) {
    return (
      <div className="bg-[#f5f6f8] min-h-full pl-10 pt-10">
        <div className="flex flex-col items-center justify-center gap-2 w-150  text-balance p-12 bg-white rounded-lg shadow-md border-2 border-gray-200 ">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">{extractFactorsFirstTrans}</h2>
          <div className="flex text-center text-lg text-gray-600">{extractFactorsFirstTrans2}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`
        bg-white
        w-full
        box-border
        overflow-auto
        h-full
        transition-[visibility,opacity]
        duration-500
        text-black
      `}
    >
      <div className="tabs tabs-box flex bg-[#d6dbe0] h-full rounded-none">
        <input
          type="radio"
          name="my_tabs_Rot"
          className={`tab basis-[12vw] text-[clamp(1rem,1.5vw,1.1rem)] hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] ${rotationActiveTabIndex === 'tab1' ? 'tab-active font-semibold bg-[#a5d6a7]' : 'bg-[#d6dbe0]'}`}
          aria-label={tabs[0].title}
          onClick={() => handleTabClick('tab1')}
        />

        <div className="tab-content bg-[#f5f6f8] border-base-300 p-6">{tabs[0].content}</div>

        <input
          type="radio"
          name="my_tabs_Rot"
          className={`tab basis-[12vw] text-[clamp(1rem,1.5vw,1.1rem)] hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] ${rotationActiveTabIndex === 'tab2' ? 'tab-active font-semibold bg-[#a5d6a7]' : 'bg-[#d6dbe0]'}`}
          aria-label={tabs[1].title}
          onClick={() => handleTabClick('tab2')}
        />

        <div className="tab-content box-border overflow-auto bg-[#f5f6f8] border-base-300 p-6">
          {tabs[1].content}
        </div>

        <input
          type="radio"
          name="my_tabs_Rot"
          className={`tab basis-[12vw] text-[clamp(1rem,1.5vw,1.1rem)] hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent] ${rotationActiveTabIndex === 'tab3' ? 'tab-active font-semibold bg-[#a5d6a7]' : 'bg-[#d6dbe0]'}`}
          aria-label={tabs[2].title}
          onClick={() => handleTabClick('tab3')}
        />

        <div className="tab-content overflow-auto bg-[#f5f6f8] border-base-300 pl-6 pr-1 pt-1">
          {tabs[2].content}
        </div>
      </div>
    </div>
  );
};

export default Rotation;
