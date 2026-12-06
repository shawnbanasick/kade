import { ToastContainer, toast, Zoom } from 'react-toastify';
import inputState from '../GlobalState/inputState';
import ExcelPanel from './ExcelPanel';
import Excel3Panel from './KandedPanel';
import PQMethodPanel from './PQMethodPanel';
import DemoDataPanel from './DemoDataPanel';
import ManualPanel from './ManualPanel';
import CsvPanel from './CsvPanel';
import { useTranslation } from 'react-i18next';
import QuincePanel from './QuincePanel';
import WarningNotification from './ErrorChecking/WarningNotification';
import ErrorNotification from './ErrorChecking/ErrorNotification';

function Input() {
  const showNotification = inputState((state) => state.notifyDataUploadSuccess);
  const updateNotifyDataUploadSuccess = inputState((state) => state.updateNotifyDataUploadSuccess);
  const inputActiveTab = inputState((state) => state.inputActiveTab);
  const updateInputActiveTab = inputState((state) => state.updateInputActiveTab);

  // put here to be able to use React hook for t
  const notify = async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    await toast.success(
      <div>
        {t('Data Loaded Successfully!')}
        <br />
        {t("Click the orange '2. Data' tab to continue")}
      </div>,
      {
        autoClose: true,
        position: 'bottom-right',
        closeOnClick: true,
        draggable: true,
        theme: 'light',
        style: {
          background: '#fff',
          color: 'dark-gray',
          outline: '1px solid #ccc',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        },
      }
    );
    await updateNotifyDataUploadSuccess(false);
  };

  const { t } = useTranslation();

  // Handler for tab clicks
  const handleTabClick = (tabId) => {
    updateInputActiveTab(tabId);
  };

  const tabs = [
    {
      title: t('XLSX'),
      content: <ExcelPanel />,
    },
    {
      title: 'Quince',
      content: <QuincePanel />,
    },
    {
      title: 'Manual',
      content: <ManualPanel />,
    },
    {
      title: t('PQMethod'),
      content: <PQMethodPanel />,
    },
    {
      title: 'CSV',
      content: <CsvPanel />,
    },
    {
      title: 'KADE File',
      content: <Excel3Panel />,
    },
    {
      title: t('Demo Data'),
      content: <DemoDataPanel />,
    },
  ];

  if (showNotification) {
    notify();
  }

  return (
    <>
      <ErrorNotification />
      <WarningNotification />
      <ToastContainer transition={Zoom} />
      <div
        className={`
        bg-[#f5f6f8]
        box-border
        w-full
        h-full
        overflow-auto
        transition-[visibility,opacity]
        duration-500
        text-black
      `}
      >
        <div
          id="innerContainer"
          className="tabs tabs-box flex bg-grey-button h-full overflow-hidden rounded-none"
        >
          <input
            type="radio"
            name="my_tabs_6"
            className={`tab basis-[12vw] text-[clamp(1rem,1.5vw,1.1rem)]  hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent] ${inputActiveTab === 'tab1' ? 'tab-active font-semibold bg-primary-button text-black' : 'bg-grey-button'}`}
            aria-label={tabs[0].title}
            onClick={() => handleTabClick('tab1')}
          />

          <div className="tab-content h-full border-base-300 pt-6 pl-6 bg-[#f5f6f8]">
            {tabs[0].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={`tab basis-[9vw] text-[clamp(1rem,1.5vw,1.1rem)]  hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent] ${inputActiveTab === 'tab2' ? 'tab-active font-semibold bg-primary-button text-black' : 'bg-grey-button'}`}
            aria-label={tabs[1].title}
            onClick={() => handleTabClick('tab2')}
          />

          <div className="tab-content border-base-300 pt-6 pl-6 bg-[#f5f6f8]">
            {tabs[1].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={`tab basis-[9vw] text-[clamp(1rem,1.5vw,1.1rem)]  hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent] ${inputActiveTab === 'tab3' ? 'tab-active font-semibold bg-primary-button text-black' : 'bg-grey-button'}`}
            aria-label={tabs[2].title}
            onClick={() => handleTabClick('tab3')}
          />

          <div className="tab-content overflow-y-auto pt-6 pl-6 bg-[#f5f6f8]">
            {tabs[2].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={`tab basis-[9vw] text-[clamp(1rem,1.5vw,1.1rem)]  hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent] ${inputActiveTab === 'tab4' ? 'tab-active font-semibold bg-primary-button text-black' : 'bg-grey-button'}`}
            aria-label={tabs[3].title}
            onClick={() => handleTabClick('tab4')}
          />

          <div className="tab-content bg-[#f5f6f8] border-base-300 pt-6 pl-6">
            {tabs[3].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={`tab basis-[9vw] text-[clamp(1rem,1.5vw,1.1rem)]  hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent] ${inputActiveTab === 'tab5' ? 'tab-active font-semibold bg-primary-button text-black' : 'bg-grey-button'}`}
            aria-label={tabs[4].title}
            onClick={() => handleTabClick('tab5')}
          />

          <div className="tab-content bg-[#f5f6f8] border-base-300 pt-6 pl-6">
            {tabs[4].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={`tab basis-[9vw] text-[clamp(1rem,1.5vw,1.1rem)]  hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent] ${inputActiveTab === 'tab6' ? 'tab-active font-semibold bg-primary-button text-black' : 'bg-grey-button'}`}
            aria-label={tabs[5].title}
            onClick={() => handleTabClick('tab6')}
          />

          <div className="tab-content bg-[#f5f6f8] border-base-300 pt-2 pl-6">
            {tabs[5].content}
          </div>

          <input
            type="radio"
            name="my_tabs_6"
            className={`tab basis-[9vw] text-[clamp(1rem,1.5vw,1.1rem)]  hover:shadow-[inset_0_0_0_4px_#666,_0_0_1px_transparent] ${inputActiveTab === 'tab7' ? 'tab-active font-semibold bg-primary-button text-black' : 'bg-grey-button'}`}
            aria-label={tabs[6].title}
            onClick={() => handleTabClick('tab7')}
          />

          <div className="tab-content bg-[#f5f6f8] border-base-300 pt-6 pl-6">
            {tabs[6].content}
          </div>
        </div>
      </div>
    </>
  );
}

export default Input;
