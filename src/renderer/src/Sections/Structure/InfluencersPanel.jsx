import { useTranslation } from 'react-i18next';

// flaggedByFactor[levelIdx][factorIdx] = [{ sort, loading }, ...]
// levelIdx and factorIdx are 0-based, so level 3 / factor 2 is [2][1], shown as "3-2".
export const computeInfluencers = (flaggedByFactor, getName) => {
  if (!Array.isArray(flaggedByFactor)) return [];
  const byParticipant = new Map();

  flaggedByFactor.forEach((levelArr, levelIdx) => {
    if (!Array.isArray(levelArr)) return;
    levelArr.forEach((entries, factorIdx) => {
      if (!Array.isArray(entries)) return;
      const label = `${levelIdx + 1}-${factorIdx + 1}`;

      entries.forEach((entry) => {
        const sort = entry?.sort;
        if (sort == null) return;
        const rec = byParticipant.get(sort) ?? { sortIndex: sort, score: 0, factors: [] };
        rec.score += Math.abs(Number(entry.loading) || 0);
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
const InfluencersPanel = ({ influencers }) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col h-full bg-white rounded-md shadow-md border border-gray-100 text-xs">
      <div className="px-3 py-2 font-semibold text-sm border-b border-gray-100">
        {t('Key Participants')}
      </div>

      {influencers.length === 0 ? (
        <div className="p-3 text-gray-500">{t('No auto-flagged participants')}</div>
      ) : (
        <div className="overflow-y-auto min-h-0">
          <table className="w-full">
            <thead className="sticky top-0 bg-white text-left text-gray-500">
              <tr>
                <th className="px-3 py-1 w-10">{t('Rank')}</th>
                <th className="px-1 py-1 min-w-48">{t('Participant')}</th>
                <th className="px-1 py-1">{t('Factors')}</th>
              </tr>
            </thead>
            <tbody>
              {influencers.map((p) => (
                <tr key={p.sortIndex} className="border-t border-gray-100 align-top">
                  <td className="px-3 py-1 font-semibold">{p.rank}</td>
                  <td className="px-1 py-1" title={`${t('Influence')}: ${p.score.toFixed(2)}`}>
                    {p.name}
                  </td>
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
