import { useTranslation } from 'react-i18next';

/**
 * Side panel listing the participants autoflagged on the selected factor.
 * Render it OUTSIDE the element that is exported to PNG/SVG so it never
 * appears in the saved images.
 *
 * Props:
 *   selected: { level, factor } (1-based, as in the node id "level-factor") or null
 *   flaggedByFactor: result of buildFlaggedByFactor (index [level - 1][factor - 1])
 *   getName: (sortIndex) => participant name
 *   onClose: () => void
 */
const FlaggedParticipantsPanel = ({ selected, flaggedByFactor, getName, onClose }) => {
  const { t } = useTranslation();
  if (!selected) return null;

  const { level, factor } = selected;
  const levelData = flaggedByFactor?.[level - 1];
  const flagged = levelData?.[factor - 1];

  return (
    <div className="w-72 max-h-[70%] overflow-auto bg-white rounded-md shadow-md border border-gray-200 p-3 text-xs">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="font-semibold text-sm">
            {t('Factor')} {level}-{factor}
          </div>
          <div className="text-gray-500">
            {level === 1
              ? t('Autoflagging is not evaluated for the first unrotated component')
              : `${level} ${t('factors')}`}
          </div>
        </div>
        <button
          onClick={onClose}
          className="px-2 text-gray-500 hover:text-black"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      {flagged && (
        <>
          <div className="mb-1 font-medium">
            {flagged.length} {t('flagged participants')}
          </div>
          {flagged.length === 0 ? (
            <div className="text-gray-500">{t('No participants flagged on this factor')}</div>
          ) : (
            <table className="w-full border-collapse">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-1 pr-2 font-normal">{t('Participant')}</th>
                  <th className="py-1 text-right font-normal">{t('Loading')}</th>
                </tr>
              </thead>
              <tbody>
                {flagged.map(({ sort, loading }) => (
                  <tr key={sort} className="border-b border-gray-100">
                    <td className="py-1 pr-2">{getName(sort)}</td>
                    <td className="py-1 text-right tabular-nums">{loading.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
};

export default FlaggedParticipantsPanel;
