import determineNumberPCs from '../Factors/PcaLogic/determineNumberPCs';
import correlationState from '../GlobalState/correlationState';
import cloneDeep from 'lodash/cloneDeep';
import PromiseWorker from 'promise-worker';
import structureState from '../GlobalState/structureState';
import { MarkerType } from 'reactflow';
import coreState from '../GlobalState/coreState';
import factorState from '../GlobalState/factorState';

const structureDispatch = () => {
  const X = cloneDeep(correlationState.getState().correlation5Calcs);
  const forcedAll = cloneDeep(correlationState.getState().forcedGraphDataAll);
  const forcedPos = cloneDeep(correlationState.getState().forcedGraphDataPos);
  const forcedNeg = cloneDeep(correlationState.getState().forcedGraphDataNeg);
  const statements = cloneDeep(coreState.getState().statements);
  const participantIds = cloneDeep(coreState.getState().respondentNames);

  const totalStatements = coreState.getState().numStatements;
  const numberofPrincipalComps = determineNumberPCs();

  const mainDataObject = coreState.getState().mainDataObject;
  const sortsArray = mainDataObject.map((item) => item.rawSort);
  const rawSorts = [...sortsArray];

  // dispatch STRUCTURE webWorker
  const worker = new Worker(new URL('./webWorkerPca.js', import.meta.url), { type: 'module' });
  const promiseWorker = new PromiseWorker(worker);
  let initialEdges = [];

  // receive webWorker response
  promiseWorker
    .postMessage(
      JSON.stringify([
        X,
        numberofPrincipalComps,
        totalStatements,
        forcedAll,
        forcedPos,
        forcedNeg,
        participantIds,
        rawSorts,
      ])
    )
    .then(function (response) {
      let data = [...response[0]];
      let factorIndices = [...response[1]];
      let forcedPos = [...response[2]];
      let forcedNeg = [...response[3]];
      let forcedAll = [...response[4]];
      let explainedVarianceArrays = [...response[5]];

      const factorArrays = response[10]; // [level][factor] -> {z, score, rank, nFlagged} | null
      // statementLists[L-1][F-1] = ranked statement list for factor F at level L (or null)
      const statementListsById = {};
      factorArrays?.forEach((level, levelIdx) =>
        level.forEach((fa, f) => {
          if (!fa) return;
          statementListsById[`${levelIdx + 1}-${f + 1}`] = statements
            .map((text, s) => ({
              number: s + 1,
              text,
              z: fa.z[s],
              score: fa.score[s],
              rank: fa.rank[s],
            }))
            .sort((a, b) => a.rank - b.rank);
        })
      );

      // console.log('level 5, factor 1:', statementListsById['5-1']);
      // console.log('level 5, factor 2:', statementListsById['5-2']);
      // console.log('level 5, factor 3:', statementListsById['5-3']);
      // console.log('level 5, factor 4:', statementListsById['5-4']);
      // console.log('level 5, factor 5:', statementListsById['5-5']);

      data.forEach((item) => {
        if (Math.abs(item[3]) > 0.3) {
          let tempObj = {
            id: item[0],
            source: item[1],
            target: item[2],
            label: item[3].toString().replace('0.', '.'),
            type: 'straight',
            style: {
              strokeWidth: 1.5,
              stroke: 'black',
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              width: 8,
              height: 8,
              color: 'black',
            },
          };
          initialEdges.push(tempObj);
        }
      });
      structureState.setState({
        responseArray: data,
        initialEdges: initialEdges,
        explainedVarianceArrays: explainedVarianceArrays,
        layoutOrder: response[6],
        layoutAnchors: response[7],
        flaggedByFactor: response[8],
        significantStatementList: response[9],
        statementListsById: statementListsById,
      });
      correlationState.setState({
        factorIndices: factorIndices,
        forcedGraphDataPos: forcedPos,
        forcedGraphDataNeg: forcedNeg,
        forcedGraphDataAll: forcedAll,
      });
    })
    .catch(function (error) {
      console.error(error);
      // handle error
    });

  // dispatch PARALLEL webWorker
  const worker2 = new Worker(new URL('./webWorkerParallel.js', import.meta.url), {
    type: 'module',
  });
  const promiseWorker2 = new PromiseWorker(worker2);

  promiseWorker2
    .postMessage(JSON.stringify(sortsArray))
    .then(function (response) {
      const means = [...response[1]];
      const p95 = [...response[2]];

      const meansDataArray = [];
      const p95DataArray = [];

      means.forEach((item, index) => {
        meansDataArray.push([index + 1, item]);
      });

      p95.forEach((item, index) => {
        p95DataArray.push([index + 1, item]);
      });

      factorState.setState({ parallelMeans: meansDataArray });
      factorState.setState({ parallel95: p95DataArray });
      structureState.setState({ hasParallelAnalysisFinished: true });
    })
    .catch(function (error) {
      console.error(error);
      // handle error
    });
};

export default structureDispatch;
