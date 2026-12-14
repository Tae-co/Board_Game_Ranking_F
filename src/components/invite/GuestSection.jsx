import { V } from '../../utils/cssUtils';
import { RankRowSkeleton } from '../Skeleton';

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
 * 게임방 랭킹 아래 게스트 영역. 게스트 줄은 랭킹 목록 안에 들어가고, 여기는 + 게스트 추가와 안내 한 줄만.
 * 게스트가 하나도 없을 때만 제목과 빈 안내를 보여 준다. 멤버가 아니면(onAdd 없음) 추가하지 못한다.
 */
const GuestSection = ({ guests, loading, error, onRetry, onAdd, t }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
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
      <>
        <span style={{ fontSize: 15, fontWeight: 900, color: V('--th-text') }}>{t('guest', 'sectionTitle')}</span>
        <Notice>{t('guest', 'emptyTitle')}<br />{t('guest', 'emptyDesc')}</Notice>
      </>
    )}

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
