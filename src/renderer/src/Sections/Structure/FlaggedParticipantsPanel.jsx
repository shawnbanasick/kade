import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import structureState from '../GlobalState/structureState';
/**
 * Side panel listing the participants autoflagged on the selected factor.
 * Render it OUTSIDE the element that is exported to PNG/SVG so it never
 * appears in the saved images.
 *
 */

const TOP_BOTTOM_COUNT = 5;

const scoreClass = (score) => {
  if (score > 0) return 'bg-green-100 text-green-800';
  if (score < 0) return 'bg-red-100 text-red-800';
  return 'bg-gray-100 text-gray-700';
};

const statementText = (item) =>
  typeof item.text === 'string' ? item.text : (item.text?.text ?? '');

const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

const downloadFactorArrayCsv = (list, level, factor) => {
  const header = [
    'Level',
    'Factor',
    'Rank',
    'Statement number',
    'Q sort value',
    'Z-score',
    'Statement',
  ];
  const rows = list.map((item) => [
    level,
    factor,
    item.rank,
    item.number ?? '',
    item.score,
    item.z.toFixed(3),
    statementText(item),
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');

  // BOM so Excel reads UTF-8 (accents, non-Latin scripts) correctly
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `factor-array_${level}-${factor}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const StatementRows = ({ items }) =>
  items.map((item) => (
    <tr key={item.rank} className="border-b border-gray-100 align-top">
      <td className="py-1 pl-2 pr-2">
        <span
          className={`inline-block min-w-[1.5rem] text-center rounded px-1 tabular-nums ${scoreClass(
            item.score
          )}`}
        >
          {item.score > 0 ? `+${item.score}` : item.score}
        </span>
      </td>
      <td className="py-1 pr-2 leading-snug">{statementText(item)}</td>
      <td className="py-1 pr-2 text-right tabular-nums text-gray-600">{item.z.toFixed(2)}</td>
    </tr>
  ));

/** Props:
 *   selected: { level, factor } (1-based, as in the node id "level-factor") or null
 *   flaggedByFactor: result of buildFlaggedByFactor (index [level - 1][factor - 1])
 *   getName: (sortIndex) => participant name
 *   onClose: () => void
 *   statementListsById: { [key: string]: any }
 */
const FlaggedParticipantsPanel = ({
  selected,
  flaggedByFactor,
  getName,
  onClose,
  statementListsById,
}) => {
  const { t } = useTranslation();
  // const [tab, setTab] = useState('participants'); // 'participants' | 'statements'
  const [view, setView] = useState('all'); // 'all' | 'top' | 'bottom'

  const tab = structureState((state) => state.tab);
  const setTab = structureState((state) => state.updateTab);

  // null-safe: selected is null until a factor box is clicked
  const level = selected?.level;
  const factor = selected?.factor;
  const flagged = selected ? flaggedByFactor?.[level - 1]?.[factor - 1] : undefined;
  const statementList = selected ? statementListsById?.[`${level}-${factor}`] : undefined;

  useEffect(() => {
    setView('all');
  }, [selected?.level, selected?.factor]);

  // list is sorted by rank (most agree first); bottom is shown most-disagree first
  const visibleStatements = !statementList
    ? []
    : view === 'top'
      ? statementList.slice(0, TOP_BOTTOM_COUNT)
      : view === 'bottom'
        ? statementList.slice(-TOP_BOTTOM_COUNT).reverse()
        : statementList;

  const tabClass = (name) =>
    `px-3 py-1.5 -mb-px border-b-2 ${
      tab === name
        ? 'border-black font-medium text-black'
        : 'border-transparent text-gray-500 hover:text-black'
    }`;

  const viewClass = (name) =>
    `px-2 py-1 border border-gray-300 -ml-px first:ml-0 first:rounded-l last:rounded-r ${
      view === name ? 'bg-gray-800 text-white border-gray-800' : 'bg-white hover:bg-gray-100'
    }`;

  if (!selected) {
    return (
      <div className="w-full bg-white text-center font-semibold rounded-md shadow-md border border-gray-200 p-3 text-base text-gray-700">
        {t('For information, click on a factor label (e.g. "2/1")')}
      </div>
    );
  }

  return (
    <div className="w-120 max-h-[100%] flex flex-col bg-white rounded-md shadow-md border border-gray-200 text-xs">
      {/* fixed header */}
      <div className="p-3 pb-0 shrink-0">
        <div className="flex items-start justify-between mb-2">
          <div>
            <div className="font-semibold text-sm">
              {t('Factor')} {level}-{factor}
            </div>
            <div className="text-gray-500">
              {level === 1 ? t('First unrotated component') : `${level} ${t('factors')}`}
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

        <div className="flex border-b border-gray-200">
          <button className={tabClass('participants')} onClick={() => setTab('participants')}>
            {t('Participants')} ({flagged?.length ?? 0})
          </button>
          <button className={tabClass('statements')} onClick={() => setTab('statements')}>
            {t('Factor Statements')}
          </button>
        </div>
      </div>

      {/* body */}
      <div className="p-3 grow min-h-0 flex flex-col">
        {tab === 'participants' && flagged && (
          <>
            {flagged.length === 0 ? (
              <div className="text-gray-500">{t('No participants flagged on this factor')}</div>
            ) : (
              /* scrollable participants container */
              <div className="max-h-154 min-h-0 overflow-y-auto border border-gray-200 rounded">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 bg-white shadow-[0_1px_0_0_theme(colors.gray.200)]">
                    <tr className="text-left text-gray-500">
                      <th className="py-1 pl-2 pr-2 font-normal">{t('Participant')}</th>
                      <th className="py-1 pr-2 text-right font-normal">{t('Loading')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flagged.map(({ sort, loading }) => (
                      <tr key={sort} className="border-b border-gray-100">
                        <td className="py-1 pl-2 pr-2">{getName(sort)}</td>
                        <td className="py-1 pr-2 text-right tabular-nums">{loading.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'statements' &&
          (!statementList ? (
            <div className="text-gray-500">
              {t('No factor array: no participants are flagged on this factor')}
            </div>
          ) : (
            <>
              {/* fixed toolbar */}
              <div className="flex items-center justify-between mb-2 shrink-0">
                <div className="flex">
                  <button className={viewClass('all')} onClick={() => setView('all')}>
                    {t('All')}
                  </button>
                  <button className={viewClass('top')} onClick={() => setView('top')}>
                    {t('Top')} {TOP_BOTTOM_COUNT}
                  </button>
                  <button className={viewClass('bottom')} onClick={() => setView('bottom')}>
                    {t('Bottom')} {TOP_BOTTOM_COUNT}
                  </button>
                </div>
                <button
                  onClick={() => downloadFactorArrayCsv(statementList, level, factor)}
                  className="px-2 py-1 border border-gray-300 rounded hover:bg-gray-100"
                >
                  {t('Download CSV')}
                </button>
              </div>

              {/* scrollable statements container */}
              <div className="max-h-154 min-h-0 overflow-y-auto border border-gray-200 rounded">
                <table className="w-full border-collapse">
                  <thead className="sticky top-0 bg-white shadow-[0_1px_0_0_theme(colors.gray.200)]">
                    <tr className="text-left text-gray-500">
                      <th className="py-1 pl-2 pr-2 text-center font-normal w-12">{t('Sort')}</th>
                      <th className="py-1 pr-2 font-normal">{t('Statement')}</th>
                      <th className="py-1 pr-2 text-right font-normal w-12">z</th>
                    </tr>
                  </thead>
                  <tbody>
                    <StatementRows items={visibleStatements} />
                  </tbody>
                </table>
              </div>
            </>
          ))}
      </div>
    </div>
  );
};

export default FlaggedParticipantsPanel;
