import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

const MIN_AWAY_MS = 60 * 1000;

/**
 * 앱이 백그라운드에서 1분 이상 있다가 돌아오면 onResume을 부른다.
 * 전역 refetchOnWindowFocus는 꺼져 있어서(main.jsx) 다른 사람이 기록한 결과가 복귀 후에도 안 보였다.
 */
export const useRefetchOnResume = (onResume) => {
  const onResumeRef = useRef(onResume);
  useEffect(() => { onResumeRef.current = onResume; });

  useEffect(() => {
    let hiddenAt = null;
    const onHidden = () => { hiddenAt = Date.now(); };
    const onVisible = () => {
      if (hiddenAt === null) return;
      const awayMs = Date.now() - hiddenAt;
      hiddenAt = null;
      if (awayMs >= MIN_AWAY_MS) onResumeRef.current();
    };

    if (Capacitor.isNativePlatform()) {
      const handler = CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) onVisible(); else onHidden();
      });
      return () => { handler.then(h => h.remove()); };
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') onVisible(); else onHidden();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);
};
