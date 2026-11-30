import formatExcelType3ForDisplay from '../KandedLogic/formatExcelType3ForDisplay';
import i18n from 'i18next';
import inputState from '../../../GlobalState/inputState';
import appState from '../../../GlobalState/appState';
import projectHistoryState from '../../../GlobalState/projectHistoryState';
import coreState from '../../../GlobalState/coreState';
import createStatementNumArray from '../../Zip/createStatementNumArray';
import { sheetToCsv } from '../../Excel/sheetHelpers';

function parseCSV(text) {
  const rows = [];
  let row = [],
    field = '',
    inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } // escaped quote
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function extractKadeData(text) {
  const rows = parseCSV(text);

  // Find a row whose label cell matches, return the cell right after it
  const getValue = (label) => {
    const re = new RegExp('^\\s*' + label + '\\s*:?\\s*$', 'i');
    for (const row of rows) {
      const idx = row.findIndex((cell) => re.test(cell));
      if (idx !== -1) return (row[idx + 1] ?? '').trim();
    }
    return null;
  };

  const projectName = getValue('Project Name');
  const qSortRaw = getValue('Q sort Design');
  const qSortDesign = qSortRaw
    ? qSortRaw
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => !Number.isNaN(n))
    : null;

  return { projectName, qSortDesign };
}

let errorObject = {
  hasError: false,
  errorMessage: '',
  errorStackTrace: '',
  extendedErrorMessage: '',
};

//**
//** Main Funtion
//**

function parseExcelType3(workbook) {
  let worksheet;
  let hasStatementsWorksheet = false;
  let hasAnalysisOverviewWorksheet = false;
  let hasSortsWorksheetFromKenQ = false;
  const allDataObject = {};

  // iterate through every sheet and pull values
  const sheetNameList = workbook.sheetNames;

  try {
    // data = e.target.result;

    sheetNameList.forEach((y) => {
      worksheet = workbook.sheets[y];

      y = y.toLowerCase();

      // find Project information
      if (y === 'project overview' || y === 'analysis overview' || y === 'project information') {
        // turn off error report
        hasAnalysisOverviewWorksheet = true;

        const information = sheetToCsv(worksheet);
        const { projectName, qSortDesign } = extractKadeData(information);

        allDataObject.projectName = projectName;
        allDataObject.qSortDesign = qSortDesign;
      } else if (y === 'q-sorts' || y === 'q sorts') {
        // turn off error report
        hasSortsWorksheetFromKenQ = true;

        const sorts = sheetToCsv(worksheet);

        allDataObject.sorts = sorts;
      } else if (y === 'statements') {
        // turn off error report
        hasStatementsWorksheet = true;
        const statements = sheetToCsv(worksheet);

        allDataObject.statements = statements;
      }
    }); // end iteration of for each

    if (hasAnalysisOverviewWorksheet === false) {
      console.log(JSON.stringify('missing overview worksheet'));
      errorObject.hasError = true;
      errorObject.errorMessage = `${i18n.t("The 'Project Information' tab is missing from the spreadsheet")}`;
      errorObject.errorStackTrace = `${i18n.t('no stack trace available')}`;
      errorObject.extendedErrorMessage = `${i18n.t('Check the spreadsheet type')}`;
    }
    if (hasSortsWorksheetFromKenQ === false) {
      console.log('missing sorts worksheet');
      errorObject.hasError = true;
      errorObject.errorMessage = `${i18n.t('The Q-sorts worksheet tab is missing from the spreadsheet')}`;
      errorObject.errorStackTrace = `${i18n.t('no stack trace available')}`;
      errorObject.extendedErrorMessage = `${i18n.t('Check the spreadsheet type')}`;
    }
    if (hasStatementsWorksheet === false) {
      console.log(JSON.stringify('missing statements worksheet'));
      errorObject.hasError = true;
      errorObject.errorMessage = `${i18n.t('The Statements worksheet tab is missing from the spreadsheet')}`;
      errorObject.errorStackTrace = `${i18n.t('no stack trace available')}`;
      errorObject.extendedErrorMessage = `${i18n.t('Check the spreadsheet type')}`;
    }

    // **
    // ** If no immediate errors, send to processing
    // **

    let finalProcessing = {};
    if (errorObject.hasError === false) {
      finalProcessing = formatExcelType3ForDisplay(allDataObject);
    }

    errorObject = finalProcessing.errorObject || errorObject;

    //** THROW FINAL PROCESSING ERROR? **//
    if (errorObject.hasError) {
      inputState.setState({
        showWarningMessageBar: false,
        showErrorMessageBar: true,
        errorMessage: errorObject.errorMessage,
        errorStackTrace: errorObject.errorStackTrace,
        extendedErrorMessage: errorObject.extendedErrorMessage,
        showDataImportSuccessMessage: false,
      });
      throw new Error(errorObject.errorMessage);
    }

    //**
    //** SUCCESSFUL LOAD
    //**

    let statementNumArray = createStatementNumArray(finalProcessing.statements.length);

    appState.setState({ isDataButtonGreen: true, isInputButtonGreen: true });

    projectHistoryState.setState({ projectHistoryArray: finalProcessing.projectHistoryArray });

    coreState.setState({
      projectName: finalProcessing.projectName,
      statements: finalProcessing.statements,
      sortsDisplayText: finalProcessing.sortsDisplayText,
      numQsorts: finalProcessing.numQsorts,
      numStatements: finalProcessing.numStatements,
      qSortPattern: finalProcessing.qSortPattern,
      mainDataObject: finalProcessing.mainDataObject,
      multiplierArray: finalProcessing.multiplierArray,
      respondentNames: finalProcessing.respondentNames,
      statementNumArray: statementNumArray,
    });

    inputState.setState({
      dataOrigin: 'excel',
      statementsLoaded: true,
      areQsortsLoaded: true,
      isQsortPatternLoaded: true,
      isDataAlreadyLoaded: true,
      sortsLoaded: true,
      notifyDataUploadSuccess: true,
      isLoadExcelT1ButtonGreen: true,
    });

    setTimeout(() => {
      inputState.setState({ isLoadExcelT1ButtonGreen: true });
    }, 10);
  } catch (error) {
    console.log('error caught in parseExcelType3:', error);
  } // end error catching
}

export default parseExcelType3;
