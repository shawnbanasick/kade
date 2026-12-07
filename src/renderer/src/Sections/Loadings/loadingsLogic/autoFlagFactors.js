import transposeMatrix from '../../../Utils/transposeMatrix';
import loadingsTableDataPrep from '../LoadingsTable/loadingsTableDataPrep';
import calculateCommunalities from '../../Rotation/varimaxLogic/2calculateCommunalities';
import calculateSigCriterionValues from '../../Rotation/varimaxLogic/2calculateSigCriterionValues';
import i18n from 'i18next';
import loadingState from '../../GlobalState/loadingState';
import rotationState from '../../GlobalState/rotationState';
import outputState from '../../GlobalState/outputState';
import factorState from '../../GlobalState/factorState';

const autoFlagFactors = () => {
  loadingState.setState({
    isLoadingAutoflag: true,
    autoflagButtonColor: 'bg-primary-button',
  });

  // give button time to display loading spinner
  setTimeout(() => {
    try {
      const { userSelectedSigLevel, requireMajorityCommonVariance } = loadingState.getState();

      const lookupTable = {
        3.891: 'P < 0.0001',
        3.481: 'P < 0.0005',
        3.291: 'P < 0.001',
        2.807: 'P < 0.005',
        2.575: 'P < 0.01',
        1.96: 'P < 0.05',
        1.645: 'P < 0.1',
        1.44: 'P < 0.15',
        1.28: 'P < 0.2',
        majority: 'Majority of Common Variance',
      };
      const criticalLevelText = lookupTable[userSelectedSigLevel] ?? String(userSelectedSigLevel);

      const comVarText = requireMajorityCommonVariance
        ? ` ${i18n.t('and a majority of common variance was required')}`
        : ` ${i18n.t('and a majority of common variance was not required')}`;

      const autoFlagHistory = [`${i18n.t('Auto-Flag')}: `, `${criticalLevelText}${comVarText}`];

      const { numFactorsKeptForRot } = rotationState.getState();

      // reset communalities
      const transposedMatrix = transposeMatrix(factorState.getState().factorMatrix);
      calculateCommunalities(transposedMatrix);
      calculateSigCriterionValues('flag');
      loadingsTableDataPrep(numFactorsKeptForRot);

      // reset manual rotation
      rotationState.setState({
        shouldShowJudgeRotDiv: false,
        judgeButtonActive: false,
        showScatterPlotTableDiv: false,
        abFactors: [],
        highlightRotfactor1: false,
        highlightRotfactor2: false,
        highlightRotfactor3: false,
        highlightRotfactor4: false,
        highlightRotfactor5: false,
        highlightRotfactor6: false,
        highlightRotfactor7: false,
        highlightRotfactor8: false,
        userSelectedRotFactors: [],
      });

      outputState.setState({
        showOutputFactorSelection: false,
        showFactorCorrelationsTable: false,
        showStandardErrorsDifferences: false,
        showFactorCharacteristicsTable: false,
        showDownloadOutputButtons: false,
        shouldDisplayFactorVizOptions: false,
        showDocxOptions: false,
      });

      loadingState.setState({
        autoFlagHistory,
        sendDataToOutputButtonColor: 'orange',
      });
    } catch (error) {
      console.error('Auto-flag failed:', error);
    } finally {
      loadingState.setState({ isLoadingAutoflag: false });
    }
  }, 10);
};

export default autoFlagFactors;
