import outputState from '../../GlobalState/outputState';
import loadingState from '../../GlobalState/loadingState';
import resetSection6 from '../../../Utils/resetSection6';

function CheckboxRenderer({ value, data, colDef }) {
  const updateUserSelectedFactors = outputState((state) => state.updateUserSelectedFactors);
  const updateShowTableDataNotSentWarning = outputState(
    (state) => state.updateShowTableDataNotSentWarning
  );
  const updateAutoflagButtonColor = loadingState((state) => state.updateAutoflagButtonColor);

  const handleCheckboxChange = () => {
    node.setDataValue(colDef.field, !value);
    resetSection6('output');
    updateUserSelectedFactors([]);
    updateShowTableDataNotSentWarning(true);
    updateAutoflagButtonColor('bg-grey-button');
  };

  return (
    <div className="h-[20px] pt-px">
      <input
        type="checkbox"
        checked={!!value}
        onChange={handleCheckboxChange}
        className="scale-[1.2] accent-[#83cafe]"
      />
    </div>
  );
}
export default CheckboxRenderer;
