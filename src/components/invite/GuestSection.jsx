import { Check } from 'lucide-react';
import { V } from '../../utils/cssUtils';
import { RankRowSkeleton } from '../Skeleton';
import { fillCount } from '../../utils/fillCount';

export const GuestAvatar = ({ name, size = 28, fontSize = 11 }) => (
  <span style={{
    width: size, height: size, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box',
    border: `1.5px dashed var(--th-text-sub)`, color: V('--th-text-sub'),
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize, fontWeight: 700,
  }}>
    {(name || '?')[0]}
  </span>
);

export const GuestTag = ({ t, style }) => (
  <span style={{
    fontSize: 10, fontWeight: 700, color: V('--th-text-sub'), border: `1px solid var(--th-border)`,
    borderRadius: 20, padding: '0 6px', marginLeft: 5, whiteSpace: 'nowrap', ...style,
  }}>
    {t('guest', 'tag')}
  </span>
);

const GuestRow = ({ guest, selected, onToggle, onInvite, t }) => (
  <div
    onClick={onToggle ? () => onToggle(guest.memberId) : undefined}
    style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12,
      backgroundColor: selected ? 'color-mix(in srgb, var(--th-primary) 10%, transparent)' : V('--th-card'),
      border: `1px solid ${selected ? 'var(--th-primary)' : 'var(--th-border)'}`,
      borderLeftWidth: selected ? 4 : 1,
      cursor: onToggle ? 'pointer' : 'default',
    }}
  >
    {onToggle && (
      <span style={{
        width: 22, height: 22, borderRadius: '50%', border: `2px solid var(--th-primary)`, flexShrink: 0,
        backgroundColor: selected ? V('--th-primary') : 'transparent', boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {selected && <Check size={13} color="#fff" strokeWidth={3} />}
      </span>
    )}
    <GuestAvatar name={guest.name} />
    <span style={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600, color: V('--th-text') }}>
      <span style={{ display: 'flex', alignItems: 'center' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{guest.name}</span>
        <GuestTag t={t} />
      </span>
      <span style={{ display: 'block', fontSize: 10, fontWeight: 400, color: V('--th-text-sub') }}>
        {fillCount(t('guest', 'matchCount'), guest.matchCount)}
      </span>
    </span>
    {onInvite && (
      <button
        onClick={(e) => { e.stopPropagation(); onInvite(guest); }}
        style={{
          fontSize: 11, fontWeight: 700, color: V('--th-primary'), background: 'none',
          border: `1px solid var(--th-primary)`, borderRadius: 8, padding: '5px 9px', cursor: 'pointer', flexShrink: 0,
        }}
      >
        {t('guest', 'invite')}
      </button>
    )}
  </div>
);

const Notice = ({ children, action }) => (
  <div style={{
    borderRadius: 12, padding: '12px 14px', fontSize: 12, fontWeight: 600, color: V('--th-text-sub'),
    border: `1px dashed var(--th-border)`, lineHeight: 1.6, textAlign: 'center',
  }}>
    {children}
    {action}
  </div>
);

/**
 * 게임방 랭킹 아래 게스트 영역 — 고르기(체크), 판 수, 초대하기, + 게스트 추가.
 * 멤버가 아니면(onToggle 없음) 목록만 보고 고르거나 추가하지 못한다.
 */
const GuestSection = ({
  guests, loading, error, onRetry, selectedPlayers, onToggle, onInvite, onAdd, onClaim, t,
}) => (
  <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <span style={{ fontSize: 15, fontWeight: 900, color: V('--th-text') }}>
        {t('guest', 'sectionTitle')}
        <span style={{ fontSize: 12, fontWeight: 600, color: V('--th-text-sub'), marginLeft: 6 }}>{t('guest', 'sectionHint')}</span>
      </span>
      {onClaim && guests.length > 0 && (
        <button onClick={onClaim} style={{ fontSize: 12, fontWeight: 600, color: V('--th-primary'), background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          {t('guest', 'claimLink')} ›
        </button>
      )}
    </div>

    {loading && [0, 1].map(i => <RankRowSkeleton key={i} />)}
    {!loading && error && (
      <Notice action={(
        <button onClick={onRetry} style={{ display: 'block', margin: '6px auto 0', fontSize: 12, fontWeight: 700, color: V('--th-primary'), background: 'none', border: 'none', cursor: 'pointer' }}>
          {t('guest', 'retry')}
        </button>
      )}>
        {t('guest', 'loadFailed')}
      </Notice>
    )}
    {!loading && !error && guests.length === 0 && (
      <Notice>{t('guest', 'emptyTitle')}<br />{t('guest', 'emptyDesc')}</Notice>
    )}
    {!loading && !error && guests.map(g => (
      <GuestRow
        key={g.guestId}
        guest={g}
        selected={selectedPlayers.has(g.memberId)}
        onToggle={onToggle}
        onInvite={onInvite}
        t={t}
      />
    ))}

    {onAdd && (
      <button
        onClick={onAdd}
        style={{
          border: `1.5px dashed var(--th-primary)`, borderRadius: 12, padding: 11, background: 'none',
          color: V('--th-primary'), fontSize: 13, fontWeight: 700, cursor: 'pointer',
        }}
      >
        {t('guest', 'add')}
      </button>
    )}
    {guests.length > 0 && (
      <p style={{ margin: 0, fontSize: 11, color: V('--th-text-sub'), lineHeight: 1.5 }}>{t('guest', 'scoreNote')}</p>
    )}
  </div>
);

export default GuestSection;
