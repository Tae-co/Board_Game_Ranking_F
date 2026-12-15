import { V } from '../../utils/cssUtils';
import { PULL_THRESHOLD } from '../../hooks/usePullToRefresh';

/** 당겨서 새로고침 표시. 시안: docs/design/ranking-pull-refresh.html (완료 토스트 없음, 오류 토스트만) */
const PullRefreshIndicator = ({ pull, refreshing, failed, failText }) => (
  <>
    {pull > 0 && (
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 0, height: pull,
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', pointerEvents: 'none',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%', marginBottom: 6,
          backgroundColor: V('--th-card'), border: `1px solid ${V('--th-border')}`,
          boxShadow: '0 2px 6px rgba(0,0,0,.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: refreshing ? 1 : Math.min(pull / PULL_THRESHOLD, 1) * 0.6 + 0.2,
        }}>
          <svg
            width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke={V('--th-primary')} strokeWidth="3" strokeLinecap="round"
            style={refreshing
              ? { animation: 'spin .8s linear infinite' }
              : { transform: `rotate(${(pull / PULL_THRESHOLD) * 270}deg)` }}
          >
            <path d="M21 12a9 9 0 1 1-6.2-8.55" />
          </svg>
        </div>
      </div>
    )}
    {failed && (
      <div role="status" style={{
        position: 'fixed', left: '50%', transform: 'translateX(-50%)',
        top: 'calc(64px + env(safe-area-inset-top))', zIndex: 20,
        backgroundColor: V('--th-card'), border: `1px solid ${V('--th-border')}`, color: V('--th-text'),
        padding: '8px 14px', borderRadius: 999, fontSize: 13, whiteSpace: 'nowrap',
        boxShadow: '0 2px 6px rgba(0,0,0,.12)',
      }}>
        {failText}
      </div>
    )}
  </>
);

export default PullRefreshIndicator;
