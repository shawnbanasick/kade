import GeneralButton from '../../Utils/GeneralButton';
import { useTranslation } from 'react-i18next';
import coreState from '../GlobalState/coreState';
import cloneDeep from 'lodash/cloneDeep';

const ExportZipDataButton = () => {
  const { t } = useTranslation();

  const mainDataObject2 = coreState((state) => state.mainDataObject);
  const mainDataObject = cloneDeep(mainDataObject2);
  const multiplierArray = coreState((state) => state.multiplierArray);
  const projectName = coreState((state) => state.projectName);
  const statements = coreState((state) => state.statements);
  const respondentNames = coreState((state) => state.respondentNames);

  const handleOnClick = async () => {
    let dataObject = {
      mainDataObject,
      multiplierArray,
      projectName,
      statements,
      respondentNames,
    };

    const translationObject = {
      dialogTitle: t('Export Zip Data Export'),
      dialogMessage: t('File saved to:'),
    };

    console.log('dataObject', JSON.stringify(mainDataObject, null, 2));

    const dataContent = {
      projectName,
      type: 'zipDownload',
      data: dataObject,
    };

    var newBlob = new Blob([JSON.stringify(dataContent)], {
      type: 'text/plain;charset=ascii',
    });

    const arrayBuffer = await new Response(newBlob).arrayBuffer();

    try {
      // const buffer = new Uint8Array(data).buffer;
      window.bridge.sendLargeData('large-data', arrayBuffer, 'path');

      // const result = await window.electronAPI.saveDocx(docxContent.buffer, filepath);
      // console.log(result);
    } catch (error) {
      console.error('Failed to save file:', error);
    }
    // FileSaver.saveAs(blob, `${projectName.substring(0, 8)}.DAT`);
  };

  return (
    <GeneralButton
      className="min-w-[180px] mr-5 bg-grey-button h-[50px] hover:shadow-[inset_0_0_0_4px_#666,0_0_1px_transparent]"
      onClick={handleOnClick}
    >
      <div className="flex flex-row justify-center items-center h-full w-full gap-2">
        <div className="flex justify-center items-center mr-2.5 ml-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
        </div>
        <div className="text-xl font-medium">{t('Export Zip')}</div>
      </div>
    </GeneralButton>
  );
};

export default ExportZipDataButton;
