import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const inputState = create(
  immer((set, get) => ({
    // progress check
    areStatementsLoaded: false,
    areQsortsLoaded: false,
    areQsortsVerified: false,
    isQsortPatternLoaded: false,

    csvErrorMessage1: '',

    dataOrigin: '',

    excelErrorMessage1: '',
    errorMessage: '',
    errorStackTrace: '',
    extendedErrorMessage: '',

    hasAddedProjectName: false,

    isDataAlreadyLoaded: false,
    isForcedQsortPattern: true,
    isLoadCsvQsortsButtonGreen: false,
    isLoadCsvTextButtonGreen: false,
    isCsvDataErrorCheckButtonGreen: false,
    isLoadExcelT3ButtonGreen: false,
    isLoadExcelT2ButtonGreen: false,
    isLoadExcelT1ButtonGreen: false,
    isLoadJsonTextButtonGreen: false,
    isLoadJsonQsortsButtonGreen: false,
    isLoadSheetsCsvButtonGreen: false,
    isLoadNetlifyCsvButtonGreen: false,
    isLoadPqmethodTextButtonButtonGreen: false,
    isLoadPqmethodQsortsButtonGreen: false,
    isLoadLipsetButtonGreen: false,
    isLoadBuzzwordsButtonGreen: false,
    isLoadMotivationalButtonGreen: false,
    isLoadIpadSurveyButtonGreen: false,
    isShowFirebaseInputButtonGreen: false,
    isShowSheetsInputButtonGreen: false,
    isShowNetlifyInputButtonGreen: false,
    isLoadZipButtonGreen: false,

    disabledFirebaseButton: false,
    disabledSheetsButton: false,
    disabledNetlifyButton: false,
    userSelectSheetsPartId: 'randomId',

    jsonParticipantId: [],

    notifyDataUploadSuccess: false,

    requiredQsortPatternInput: false,

    showCsvErrorModal: false,
    showDataImportSuccessMessage: false,
    showExcelErrorModal: false,
    showErrorMessageBar: false,
    showWarningMessageBar: false,
    showWarningMessage: false,
    showFirebaseInput: false,
    showForcedInput: false,
    showSheetsInput: false,
    showExportButtons: false,
    showJsonFileLoadedMessage: false,
    showJsonParticipantIdDropdown: false,
    showNetlifyInput: false,
    sortsLoaded: false,
    sortsPasteTextArea: '',
    statementsLoaded: false,
    inputActiveTab: 'tab1',

    unforcedRadioButtonState: 'forced',
    csvUnforcedRadioButtonState: 'forced',
    isCsvQsortImportButtonDisabled: false,
    numCsvQsortsLoaded: 0,

    quinceIdMethod: 'randomId',
    quinceForcedUnforcedState: 'forced',
    isQuinceQsortImportButtonDisabled: false,
    numQuinceQsortsLoaded: 0,
    quinceQsortInputText: '',
    isPatternInputComplete: false,
    isLoadConfigXmlButtonGreen: false,
    isQuinceStatementsXMLButtonGreen: false,
    quinceRawData: [],

    quinceExportConfigXmlData: [],
    isImportConfigXmlButtonDisabled: true,
    isImportConfigXmlButtonGreen: false,

    mode: 'new',
    selectedName: '',
    draftName: '',
    draftType: 'forced',
    // draftDesign: '',
    draftFreeCols: [],
    showDelete: false,
    deleteText: '',
    ioMessage: null,
    draftStmtText: '',
    downloadZipBtnColor: 'bg-gray-button',
    downloadJsonBtnColor: 'bg-gray-button',
    stmtText: '',
    stmtStatus: '',
    participant: '',
    sorts: {},
    editingName: null,
    error: '',
    notice: '',

    updateMode: (inputValue) => set({ mode: inputValue }),
    updateSelectedName: (inputValue) => set({ selectedName: inputValue }),
    updateDraftName: (inputValue) => set({ draftName: inputValue }),
    updateDraftType: (inputValue) => set({ draftType: inputValue }),
    updateDraftFreeCols: (inputValue) => set({ draftFreeCols: inputValue }),
    updateShowDelete: (inputValue) => set({ showDelete: inputValue }),
    updateDeleteText: (inputValue) => set({ deleteText: inputValue }),
    updateIoMessage: (inputValue) => set({ ioMessage: inputValue }),
    updateDraftStmtText: (inputValue) => set({ draftStmtText: inputValue }),
    updateDownloadZipBtnColor: (inputValue) => set({ downloadZipBtnColor: inputValue }),
    updateDownloadJsonBtnColor: (inputValue) => set({ downloadJsonBtnColor: inputValue }),
    updateStmtText: (inputValue) => set({ stmtText: inputValue }),
    updateStmtStatus: (inputValue) => set({ stmtStatus: inputValue }),
    updateParticipant: (inputValue) => set({ participant: inputValue }),
    updateSorts: (inputValue) => set({ sorts: inputValue }),
    updateEditingName: (inputValue) => set({ editingName: inputValue }),
    updateError: (inputValue) => set({ error: inputValue }),
    updateNotice: (inputValue) => set({ notice: inputValue }),

    updateIsQuinceStatementsXMLButtonGreen: (inputValue) =>
      set({ isQuinceStatementsXMLButtonGreen: inputValue }),
    updateIsImportConfigXmlButtonDisabled: (inputValue) =>
      set({ isImportConfigXmlButtonDisabled: inputValue }),
    updateIsImportConfigXmlButtonGreen: (inputValue) =>
      set({ isImportConfigXmlButtonGreen: inputValue }),
    updateQuinceExportConfigXmlData: (inputValue) => set({ quinceExportConfigXmlData: inputValue }),
    updateQuinceRawData: (inputValue) => set({ quinceRawData: inputValue }),
    updateIsLoadConfigXmlButtonGreen: (inputValue) =>
      set({ isLoadConfigXmlButtonGreen: inputValue }),
    updateNumCsvQsortsLoaded: (inputValue) => set({ numCsvQsortsLoaded: inputValue }),
    updateIsCsvQsortImportButtonDisabled: (inputValue) =>
      set({ isCsvQsortImportButtonDisabled: inputValue }),
    updateCsvUnforcedRadioButtonState: (inputValue) =>
      set({ csvUnforcedRadioButtonState: inputValue }),
    updateIsPatternInputComplete: (inputValue) => set({ isPatternInputComplete: inputValue }),
    updateQuinceQsortInputText: (inputValue) => set({ quinceQsortInputText: inputValue }),
    updateIsQuinceQsortImportButtonDisabled: (inputValue) =>
      set({ isQuinceQsortImportButtonDisabled: inputValue }),
    updateNumQuinceQsortsLoaded: (inputValue) => set({ numQuinceQsortsLoaded: inputValue }),
    updateIsQuinceQsortImportButtonDisabled: (inputValue) =>
      set({ isQuinceQsortImportButtonDisabled: inputValue }),
    updateQuinceForcedUnforcedState: (inputValue) => set({ quinceForcedUnforcedState: inputValue }),
    updateQuinceIdMethod: (inputValue) => set({ quinceIdMethod: inputValue }),
    updateInputActiveTab: (inputValue) => set({ inputActiveTab: inputValue }),
    updateAreStatementsLoaded: (inputValue) => set({ areStatementsLoaded: inputValue }),
    updateAreQsortsLoaded: (inputValue) => set({ areQsortsLoaded: inputValue }),
    updateAreQsortsVerified: (inputValue) => set({ areQsortsVerified: inputValue }),
    updateIsQsortPatternLoaded: (inputValue) => set({ isQsortPatternLoaded: inputValue }),
    updateCsvErrorMessage1: (inputValue) => set({ csvErrorMessage1: inputValue }),
    updateDataOrigin: (inputValue) => set({ dataOrigin: inputValue }),
    updateExcelErrorMessage1: (inputValue) => set({ excelErrorMessage1: inputValue }),
    updateErrorMessage: (inputValue) => set({ errorMessage: inputValue }),
    updateErrorStackTrace: (inputValue) => set({ errorStackTrace: inputValue }),
    updateExtendedErrorMessage: (inputValue) => set({ extendedErrorMessage: inputValue }),
    updateHasAddedProjectName: (inputValue) => set({ hasAddedProjectName: inputValue }),
    updateIsDataAlreadyLoaded: (inputValue) => set({ isDataAlreadyLoaded: inputValue }),
    updateIsForcedQsortPattern: (inputValue) => set({ isForcedQsortPattern: inputValue }),
    updateIsLoadCsvQsortsButtonGreen: (inputValue) =>
      set({ isLoadCsvQsortsButtonGreen: inputValue }),
    updateIsLoadCsvTextButtonGreen: (inputValue) => set({ isLoadCsvTextButtonGreen: inputValue }),
    updateIsCsvDataErrorCheckButtonGreen: (inputValue) =>
      set({ isCsvDataErrorCheckButtonGreen: inputValue }),
    updateIsLoadExcelT3ButtonGreen: (inputValue) => set({ isLoadExcelT3ButtonGreen: inputValue }),
    updateIsLoadExcelT2ButtonGreen: (inputValue) => set({ isLoadExcelT2ButtonGreen: inputValue }),
    updateIsLoadExcelT1ButtonGreen: (inputValue) => set({ isLoadExcelT1ButtonGreen: inputValue }),
    updateIsLoadJsonTextButtonGreen: (inputValue) => set({ isLoadJsonTextButtonGreen: inputValue }),
    updateIsLoadQuinceQsortsButtonGreen: (inputValue) =>
      set({ isLoadQuinceQsortsButtonGreen: inputValue }),
    updateIsLoadSheetsCsvButtonGreen: (inputValue) =>
      set({ isLoadSheetsCsvButtonGreen: inputValue }),
    updateIsLoadNetlifyCsvButtonGreen: (inputValue) =>
      set({ isLoadNetlifyCsvButtonGreen: inputValue }),
    updateIsLoadPqmethodTextButtonButtonGreen: (inputValue) =>
      set({ isLoadPqmethodTextButtonButtonGreen: inputValue }),
    updateIsLoadPqmethodQsortsButtonGreen: (inputValue) =>
      set({ isLoadPqmethodQsortsButtonGreen: inputValue }),
    updateIsLoadLipsetButtonGreen: (inputValue) => set({ isLoadLipsetButtonGreen: inputValue }),
    updateIsLoadBuzzwordsButtonGreen: (inputValue) =>
      set({ isLoadBuzzwordsButtonGreen: inputValue }),
    updateIsLoadMotivationalButtonGreen: (inputValue) =>
      set({ isLoadMotivationalButtonGreen: inputValue }),
    updateIsLoadIpadSurveyButtonGreen: (inputValue) =>
      set({ isLoadIpadSurveyButtonGreen: inputValue }),
    updateIsShowFirebaseInputButtonGreen: (inputValue) =>
      set({ isShowFirebaseInputButtonGreen: inputValue }),
    updateIsShowSheetsInputButtonGreen: (inputValue) =>
      set({ isShowSheetsInputButtonGreen: inputValue }),
    updateIsShowNetlifyInputButtonGreen: (inputValue) =>
      set({ isShowNetlifyInputButtonGreen: inputValue }),
    updateIsLoadZipButtonGreen: (inputValue) => set({ isLoadZipButtonGreen: inputValue }),
    updateDisabledFirebaseButton: (inputValue) => set({ disabledFirebaseButton: inputValue }),
    updateDisabledSheetsButton: (inputValue) => set({ disabledSheetsButton: inputValue }),
    updateDisabledNetlifyButton: (inputValue) => set({ disabledNetlifyButton: inputValue }),
    updateUserSelectSheetsPartId: (inputValue) => set({ userSelectSheetsPartId: inputValue }),
    updateJsonParticipantId: (inputValue) => set({ jsonParticipantId: inputValue }),
    updateNotifyDataUploadSuccess: (inputValue) => set({ notifyDataUploadSuccess: inputValue }),
    updateRequiredQsortPatternInput: (inputValue) => set({ requiredQsortPatternInput: inputValue }),
    updateShowCsvErrorModal: (inputValue) => set({ showCsvErrorModal: inputValue }),
    updateShowDataImportSuccessMessage: (inputValue) =>
      set({ showDataImportSuccessMessage: inputValue }),
    updateShowExcelErrorModal: (inputValue) => set({ showExcelErrorModal: inputValue }),
    updateShowErrorMessageBar: (inputValue) => set({ showErrorMessageBar: inputValue }),
    updateShowWarningMessageBar: (inputValue) => set({ showWarningMessageBar: inputValue }),
    updateShowWarningMessage: (inputValue) => set({ showWarningMessage: inputValue }),
    updateShowFirebaseInput: (inputValue) => set({ showFirebaseInput: inputValue }),
    updateShowForcedInput: (inputValue) => set({ showForcedInput: inputValue }),
    updateShowSheetsInput: (inputValue) => set({ showSheetsInput: inputValue }),
    updateShowExportButtons: (inputValue) => set({ showExportButtons: inputValue }),
    updateShowJsonFileLoadedMessage: (inputValue) => set({ showJsonFileLoadedMessage: inputValue }),
    updateShowJsonParticipantIdDropdown: (inputValue) =>
      set({ showJsonParticipantIdDropdown: inputValue }),
    updateShowNetlifyInput: (inputValue) => set({ showNetlifyInput: inputValue }),
    updateSortsLoaded: (inputValue) => set({ sortsLoaded: inputValue }),
    updateSortsPasteTextArea: (inputValue) => set({ sortsPasteTextArea: inputValue }),
    updateStatementsLoaded: (inputValue) => set({ statementsLoaded: inputValue }),
    updateUnforcedRadioButtonState: (inputValue) => set({ unforcedRadioButtonState: inputValue }),
  }))
);

export default inputState;
