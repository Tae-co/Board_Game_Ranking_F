import { useLanguage } from '../../i18n/LanguageContext';
import GuestLabel from '../shared/GuestLabel';

const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

/**
 * RankInputTable - 재사용 가능한 순위 직접 입력 컴포넌트
 * supportsRankMode: true 인 게임 스키마에서 사용
 */
const RankInputTable = ({ players, rankInputs, onChange, readOnly }) => {
  const { t, lang } = useLanguage();
  const usedRanks = new Set(Object.values(rankInputs).filter(Boolean));

  return (
    <div style={{ padding: "8px 0" }}>
      {players.map((player, idx) => {
        const selected = rankInputs[player.memberId] || "";
        const isLast = idx === players.length - 1;
        return (
          <div
            key={player.memberId}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              // 마지막 행에도 밑줄을 그으면 카드 테두리와 겹쳐 선이 두 줄로 보인다
              borderBottom: isLast ? "none" : "1px solid var(--th-border)",
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 600, color: "var(--th-text)" }}>
              {player.nickname}
              <GuestLabel player={player} t={t} />
            </span>
            <select
              value={selected}
              disabled={readOnly}
              onChange={(e) => onChange(player.memberId, Number(e.target.value) || "")}
              style={{
                padding: "6px 10px",
                borderRadius: 8,
                border: `2px solid ${selected ? "var(--th-primary)" : "var(--th-border)"}`,
                backgroundColor: "var(--th-bg)",
                color: selected ? "var(--th-primary)" : "var(--th-text-sub)",
                fontSize: 14,
                fontWeight: selected ? 700 : 400,
                cursor: readOnly ? "default" : "pointer",
                outline: "none",
              }}
            >
              <option value="">{t('scoreSheet', 'selectRank')}</option>
              {players.map((_, i) => {
                const rank = i + 1;
                const isUsedByOther = usedRanks.has(rank) && rankInputs[player.memberId] !== rank;
                const label = lang === 'ko' ? `${rank}등` : ordinal(rank);
                return (
                  <option key={rank} value={rank} disabled={isUsedByOther}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        );
      })}
    </div>
  );
};

export default RankInputTable;
