import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

// flaggedByFactor[levelIdx][factorIdx] = [{ sort, loading }, ...]
// levelIdx and factorIdx are 0-based, so level 3 / factor 2 is [2][1], shown as "3-2".
//
// options.level:  'all' or a 1-based level number
// options.metric: 'abs' (sum of |loading|) or 'squared' (sum of loading²)
export const computeInfluencers = (flaggedByFactor, getName, options = {}) => {
  if (!Array.isArray(flaggedByFactor)) return [];
  const { level = 'all', metric = 'abs' } = options;
  const byParticipant = new Map();

  flaggedByFactor.forEach((levelArr, levelIdx) => {
    if (level !== 'all' && levelIdx + 1 !== level) return;
    if (!Array.isArray(levelArr)) return;

    levelArr.forEach((entries, factorIdx) => {
      if (!Array.isArray(entries)) return;
      const label = `${levelIdx + 1}-${factorIdx + 1}`;

      entries.forEach((entry) => {
        const sort = entry?.sort;
        if (sort == null) return;
        const loading = Number(entry.loading) || 0;
        const contribution = metric === 'squared' ? loading * loading : Math.abs(loading);

        const rec = byParticipant.get(sort) ?? { sortIndex: sort, score: 0, factors: [] };
        rec.score += contribution;
        rec.factors.push(label);
        byParticipant.set(sort, rec);
      });
    });
  });

  const sorted = [...byParticipant.values()]
    .map((r) => ({
      ...r,
      name: getName(r.sortIndex),
      factors: r.factors.sort((a, b) => {
        const [al, af] = a.split('-').map(Number);
        const [bl, bf] = b.split('-').map(Number);
        return al - bl || af - bf;
      }),
    }))
    .sort((a, b) => b.score - a.score || a.sortIndex - b.sortIndex);

  // Ties share a rank (1, 2, 2, 4, ...)
  let prevScore = null;
  let prevRank = 0;
  return sorted.map((r, i) => {
    const key = r.score.toFixed(3);
    const rank = key === prevScore ? prevRank : i + 1;
    prevScore = key;
    prevRank = rank;
    return { ...r, rank };
  });
};

const selectClass = 'input input-bordered h-6 text-xs px-1 py-0 min-w-0';

const InfluencersPanel = ({ flaggedByFactor, getName }) => {
  const { t } = useTranslation();
  const [level, setLevel] = useState('all');
  const [metric, setMetric] = useState('abs');

  const levelCount = Array.isArray(flaggedByFactor) ? flaggedByFactor.length : 0;
  // If the data changes and the chosen level no longer exists, fall back to all levels
  const effectiveLevel = level !== 'all' && level > levelCount ? 'all' : level;

  const influencers = useMemo(
    () => computeInfluencers(flaggedByFactor, getName, { level: effectiveLevel, metric }),
    // getName is a plain function recreated every render, so it's omitted on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [flaggedByFactor, effectiveLevel, metric]
  );

  return (
    <div className="flex flex-col h-full bg-white rounded-md shadow-md border border-gray-100 text-xs">
      <div className="px-3 pt-2 pb-1 font-semibold text-sm">{t('Key Participants')}</div>

      {/* Selectors */}
      <div className="px-3 pb-2 flex gap-2 items-center flex-wrap border-b border-gray-100">
        <label className="flex items-center gap-1">
          <span className="text-gray-500">{t('Level')}</span>
          <select
            value={effectiveLevel}
            onChange={(e) => setLevel(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className={selectClass}
          >
            <option value="all">{t('All')}</option>
            {Array.from({ length: levelCount }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1">
          <span className="text-gray-500">{t('Score')}</span>
          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            className={selectClass}
          >
            <option value="abs">|loading|</option>
            <option value="squared">loading²</option>
          </select>
        </label>
      </div>

      {influencers.length === 0 ? (
        <div className="p-3 text-gray-500">{t('No auto-flagged participants')}</div>
      ) : (
        <div className="overflow-y-auto min-h-0">
          <table className="w-full">
            <thead className="sticky top-0 bg-white text-left text-gray-500">
              <tr>
                <th className="px-3 py-1 w-10">{t('Rank')}</th>
                <th className="px-1 py-1">{t('Participant')}</th>
                <th className="px-1 py-1">{t('Score')}</th>
                <th className="px-1 py-1">{t('Factors')}</th>
              </tr>
            </thead>
            <tbody>
              {influencers.map((p) => (
                <tr key={p.sortIndex} className="border-t border-gray-100 align-top">
                  <td className="px-3 py-1 font-semibold">{p.rank}</td>
                  <td className="px-1 py-1">{p.name}</td>
                  <td className="px-1 py-1 tabular-nums">{p.score.toFixed(2)}</td>
                  <td className="px-1 py-1 text-gray-600">{p.factors.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InfluencersPanel;
