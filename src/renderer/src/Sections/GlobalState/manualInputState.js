// manualInputSlice.js
// State for the manual Q sort entry panel, written to be merged into your existing inputState store.
//
// Usage in inputState.js:
//
//import { create } from 'zustand';
// import { manualInputSlice } from './manualInputSlice';
//
//   const inputState = create((set, get) => ({
//     ...yourExistingFields,          // dataOrigin, isQsortPatternLoaded, areQsortsLoaded, ...
//     ...manualInputSlice(set),       // put this AFTER, and delete any older duplicates of these keys
//   }));
//   export default inputState;

const COLUMN_RANGE = Array.from({ length: 20 }, (_, i) => i - 6); // -6 .. +13
export const emptyDesign = () => Object.fromEntries(COLUMN_RANGE.map((c) => [c, 0]));

// A setter that accepts EITHER a plain value OR an updater function (prev => next),
// the same way React's useState setter does. The component relies on this in:
//   updateSorts((prev) => ...)          (typing into a slot)
//   updateDraftFreeCols((prev) => ...)  (toggling a free-design column)
//   updateDraftDesign((d) => ...)       (typing a pattern count)
const makeSetter = (set, key) => (value) =>
  set((state) => ({
    [key]: typeof value === 'function' ? value(state[key]) : value,
  }));

export const manualInputState = (set) => ({
  // ----- project selection -----
  mode: 'new', // 'new' | 'continue'  (never a translated string)
  selectedName: '',

  // ----- draft (unsaved) project -----
  draftName: '',
  draftType: 'forced', // 'forced' | 'free'
  draftDesign: emptyDesign(),
  draftFreeCols: [],
  draftStmtText: '',

  // ----- saved project's statements textarea -----
  stmtText: '',
  stmtStatus: '',

  // ----- participant entry -----
  participant: '',
  sorts: {}, // { [column]: string[] }   must be an object, not an array
  editingName: null,
  error: '',
  notice: '',

  // ----- dialogs / messages / button colours -----
  showDelete: false,
  deleteText: '',
  ioMessage: null, // { kind: 'ok' | 'error', text }
  downloadZipBtnColor: 'bg-grey-button', // 'bg-grey-button' | 'bg-[#a5d6a7]' (green)
  downloadJsonBtnColor: 'bg-grey-button', // 'bg-grey-button' | 'bg-[#a5d6a7]' (green)
  actionError: '',

  // ----- setters -----
  updateActionError: makeSetter(set, 'actionError'),
  updateMode: makeSetter(set, 'mode'),
  updateSelectedName: makeSetter(set, 'selectedName'),
  updateDraftName: makeSetter(set, 'draftName'),
  updateDraftType: makeSetter(set, 'draftType'),
  updateDraftDesign: makeSetter(set, 'draftDesign'),
  updateDraftFreeCols: makeSetter(set, 'draftFreeCols'),
  updateDraftStmtText: makeSetter(set, 'draftStmtText'),
  updateStmtText: makeSetter(set, 'stmtText'),
  updateStmtStatus: makeSetter(set, 'stmtStatus'),
  updateParticipant: makeSetter(set, 'participant'),
  updateSorts: makeSetter(set, 'sorts'),
  updateEditingName: makeSetter(set, 'editingName'),
  updateError: makeSetter(set, 'error'),
  updateNotice: makeSetter(set, 'notice'),
  updateShowDelete: makeSetter(set, 'showDelete'),
  updateDeleteText: makeSetter(set, 'deleteText'),
  updateIoMessage: makeSetter(set, 'ioMessage'),
  updateDownloadZipBtnColor: makeSetter(set, 'downloadZipBtnColor'),
  updateDownloadJsonBtnColor: makeSetter(set, 'downloadJsonBtnColor'),
});
