import { useEffect } from 'react';

import vizState from '../../GlobalState/vizState';
import outputState from '../../GlobalState/outputState';

import FactorViz from './FactorViz';
import captureFactorVizImages from './captureFactorVizImages';
import createFactorVizDataObjectForProps from './createFactorVizDataObjectForProps';

const styles = {
  width: '100%',
  height: 1200,
  padding: 30,
  margin: 10,
};

// todo - need to calculate dynamic height here for styles
const FactorVizDispatch = (props) => {
  // getState
  const factorVizOptions = vizState((state) => state.factorVizOptions);
  const factorData = createFactorVizDataObjectForProps(factorVizOptions);
  const dispatchProps = [...factorData];
  const updateFactorVizImages = outputState((state) => state.updateFactorVizImages);
  const hasData = Array.isArray(factorData) && factorData.length > 0;

  //* useEffect to capture factor visualization images ONCE only (keep array empty) */
  useEffect(() => {
    if (!hasData) return undefined;
    let cancelled = false;
    const t = setTimeout(async () => {
      const images = await captureFactorVizImages({ scale: 2 }, dispatchProps);
      if (!cancelled) updateFactorVizImages(images);
    }, 500); // let the SVGs finish rendering
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);

  if (!hasData) return null;

  return (
    <div className="flex flex-col gap-10 p-5">
      {factorData.map((i, index) => (
        <div key={`key${index.toString()}`} className="mx-auto">
          <FactorViz key={`viz${index}`} {...factorData[index]} {...props} {...styles} />
        </div>
      ))}
    </div>
  );
  return null;
};

export default FactorVizDispatch;
