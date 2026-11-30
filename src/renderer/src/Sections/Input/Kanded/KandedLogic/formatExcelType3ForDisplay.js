import createMainDataObject from '../../Excel/excelLogic/createMainDataObject';
import calcMultiplierArrayT2 from '../../Excel/excelLogic/calcMultiplierArrayT2';
import checkUniqueParticipantNames from '../../logic/checkUniqueParticipantNames';
import i18n from 'i18next';
import inputState from '../../../GlobalState/inputState';

let errorObject = {
  hasError: false,
  errorMessage: '',
  errorStackTrace: '',
  extendedErrorMessage: '',
};

function formatExcelType3ForDisplay(dataObject) {
  const resultsObject = {};

  try {
    // store #1
    resultsObject.projectName = dataObject?.projectName?.trim() || '';

    // store #2
    const logMessageObj1 = {
      logMessage: `${dataObject.projectName} (${i18n.t('data loaded from Excel Type 3 file')})`,
      logType: 'excel3Input',
    };
    const projectHistoryArray = [logMessageObj1];
    resultsObject.projectHistoryArray = projectHistoryArray;

    // store #3 - Q-sort pattern
    const qSortPattern = dataObject?.qSortDesign || [];
    if (qSortPattern.length === 0) {
      errorObject.hasError = true;
      errorObject.errorMessage = `${i18n.t('The Q-sort design pattern in the Excel file is missing or invalid')}`;
      errorObject.errorStackTrace = `${i18n.t('no stack trace available')}`;
      errorObject.extendedErrorMessage = `${i18n.t('Check the spreadsheet type')}`;
    }

    // store #4 - multiplierArray
    const multiplierArray = calcMultiplierArrayT2([...qSortPattern]);
    resultsObject.multiplierArray = multiplierArray;
    resultsObject.qSortPattern = qSortPattern;

    // store #5 - numStatements
    const numStatements = qSortPattern.length; // number of statements
    resultsObject.numStatements = numStatements;

    // store #9 - get statements
    let statements = dataObject?.statements || '';
    const processedStatements = statements
      .split(/\r?\n/)
      .slice(1) // Remove the header row ("statements Statement Number,Statements")
      .filter((line) => line.trim() !== '') // Skip empty lines
      .map((line) => {
        const idx = line.indexOf(',');
        if (idx === -1) return [line.trim()];

        // const num = line.slice(0, idx).trim();
        const statement = line
          .slice(idx + 1)
          .trim()
          .replace(/^"|"$/g, '') // Remove surrounding quotes added by CSV formatting
          .trim(); // Remove any spaces that were inside the quotes
        // return [num, statement];
        return statement;
      });
    resultsObject.statements = processedStatements;

    // store #11 statements number array
    const statementNumArray = [];
    for (let i = 0; i < processedStatements.length; i += 1) {
      statementNumArray.push(i + 1);
    }
    resultsObject.statementNumArray = statementNumArray;

    // store #8 - respondent sorts
    const names = [];
    const sorts = [];
    const rawSorts = dataObject?.sorts || '';
    rawSorts
      .split(/\r?\n/)
      .slice(1) // 2) Remove header row
      .filter((line) => line.trim() !== '') // Skip any trailing/empty lines
      .forEach((line) => {
        // 3) Split at the first comma
        const idx = line.indexOf(',');
        if (idx === -1) return;

        const name = line.slice(0, idx).trim();
        const rest = line.slice(idx + 1);

        // 4) Push first part to "names"
        names.push(name);

        // 5 & 6) Split second part by commas, remove last two entries, and push to "sorts"
        const values = rest
          .split(',')
          .slice(0, -2) // Drops Mean and Standard Deviation
          .map(Number); // Converts strings like "-1" into actual numbers (-1)

        sorts.push(values);
      });
    resultsObject.respondentSorts = sorts;

    // store #6 - respondent names
    const participantNames = checkUniqueParticipantNames(names);
    resultsObject.respondentNames = participantNames;

    // store #7 - number of sorts
    resultsObject.numQsorts = names.length;

    // store #10 mainDataObject
    const mainDataObject = createMainDataObject([...names], [...sorts]);
    resultsObject.mainDataObject = mainDataObject;

    // store #12 - sorts display text
    const sortsDisplayText = [];
    for (let k = 0; k < mainDataObject.length; k += 1) {
      const tempVar = `${mainDataObject[k].name} , ${mainDataObject[k].displaySort}`;
      sortsDisplayText.push(tempVar);
    }
    resultsObject.sortsDisplayText = sortsDisplayText;

    resultsObject.errorObject = errorObject;
    return resultsObject;
  } catch (error) {
    console.log(error.message); //
    console.log(error.stack);
    inputState.setState({
      showWarningMessageBar: false,
      showErrorMessageBar: true,
      errorMessage: error,
      errorStackTrace: error.stack,
      extendedErrorMessage:
        'There was an error processing the Excel Type 3 file. Please check the file format and try again.',
      showDataImportSuccessMessage: false,
    });
  }
}

export default formatExcelType3ForDisplay;
