import { dialog } from 'electron';
import currentDate1 from '../../renderer/src/Utils/currentDate1';
import currentTime1 from '../../renderer/src/Utils/currentTime1';
import fs from 'fs';

const createKKadeJsonManualFile = async (dataContent) => {
  const projectName = dataContent?.data?.name || 'allProjects';
  const timeStamp = `${currentDate1()}_${currentTime1()}`;

  // File Download
  let nameFile = `KADE_Manual_Input_Data_${projectName}_${timeStamp}.json`;

  try {
    const { canceled, filePath } = await dialog.showSaveDialog({
      defaultPath: nameFile,
    });

    // if (!canceled || !filePath) {
    //   return 'cancelled';
    // }

    if (!canceled && filePath) {
      await fs.promises.writeFile(filePath, JSON.stringify(dataContent.data, null, 2), 'utf8');
      dialog.showMessageBoxSync({
        title: 'KADE JSON Project Data Export',
        type: 'info',
        message: `File saved to:`,
        detail: `${filePath}`,
        buttons: ['OK'],
      });
    }

    // return 'success';
  } catch (err) {
    console.error('Error saving file:', err);
  }
};

export default createKKadeJsonManualFile;
