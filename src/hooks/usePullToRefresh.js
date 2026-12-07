import { useEffect, useRef, useState } from 'react';

export const PULL_THRESHOLD = 64;   // 놓았을 때 이만큼 당겼으면 새로고침 (시안 docs/design/ranking-pull-refresh.html)
const PULL_HOLD = 56;               // 불러오는 동안 목록이 머무는 위치
const PULL_MAX = 96;
const ERROR_TOAST_MS = 2000;
const MIN_SPIN_MS = 600;            // 응답이 빨라도 스피너는 이만큼 보여 준다 — 안 보이면 새로고침이 안 된 것처럼 보인다

/**
 * 창(window) 스크롤 맨 위에서 아래로 당기면 onRefresh를 부른다.
 * 맨 위에서 당길 때 touchmove를 막아 iOS 웹뷰가 화면 전체를 튕기지 않게 한다.
 * onRefresh가 reject하면 failed가 2초 동안 true가 된다.
 * 성공하면 스피너는 최소 0.6초 보인다. 실패하면 바로 걷고 오류 토스트를 띄운다.
 */
export const usePullToRefresh = ({ onRefresh, enabled = true }) => {
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);

  const onRefreshRef = useRef(onRefresh);
  useEffect(() => { onRefreshRef.current = onRefresh; });
  const refreshingRef = useRef(false);

  useEffect(() => {
    if (!enabled) return undefined;

    let startX = null;
    let startY = null;
    let distance = 0;
    let failTimer = null;
    let spinTimer = null;

    const reset = () => { startX = null; startY = null; distance = 0; };

    // 손가락 아래 세로 스크롤 영역이 맨 위가 아니면 그 영역 스크롤이 먼저다
    const innerScrolled = (el) => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (n.scrollTop > 0 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return true;
      }
      return false;
    };

    const onStart = (e) => {
      if (refreshingRef.current || window.scrollY > 0 || e.touches.length !== 1 || innerScrolled(e.target)) { reset(); return; }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const onMove = (e) => {
      if (startY === null) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      // 위로 밀거나 가로로 미는 건 당기기가 아니다 — 평소 스크롤에 넘긴다
      if (distance === 0 && (dy <= 0 || Math.abs(dx) > dy || window.scrollY > 0)) {
        if (dy < 0 || Math.abs(dx) > Math.abs(dy)) { reset(); setPull(0); setDragging(false); }
        return;
      }
      e.preventDefault();
      distance = Math.min(Math.max(dy, 0) * 0.5, PULL_MAX);
      setPull(distance);
      setDragging(true);
    };

    const onEnd = () => {
      if (startY === null) return;
      const pulled = distance;
      reset();
      setDragging(false);
      if (pulled < PULL_THRESHOLD) { setPull(0); return; }

      refreshingRef.current = true;
      setRefreshing(true);
      setPull(PULL_HOLD);
      const startedAt = Date.now();
      Promise.resolve()
        .then(() => onRefreshRef.current())
        .then(
          () => { spinTimer = setTimeout(finish, Math.max(0, MIN_SPIN_MS - (Date.now() - startedAt))); },
          () => {
            setFailed(true);
            clearTimeout(failTimer);
            failTimer = setTimeout(() => setFailed(false), ERROR_TOAST_MS);
            finish();
          },
        );
    };

    const finish = () => {
      spinTimer = null;
      refreshingRef.current = false;
      setRefreshing(false);
      setPull(0);
    };

    // 시스템이 제스처를 끊은 건 놓은 게 아니다 — 새로고침 없이 되돌린다
    const onCancel = () => { reset(); setPull(0); setDragging(false); };

    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onCancel);
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onCancel);
      clearTimeout(failTimer);
      setFailed(false);   // 타이머를 지웠으니 토스트도 같이 걷는다 — 안 그러면 다음 실패까지 남는다
      if (spinTimer) { clearTimeout(spinTimer); finish(); }
      setPull(0);
      setDragging(false);
    };
  }, [enabled]);

  return { pull, dragging, refreshing, failed };
};
