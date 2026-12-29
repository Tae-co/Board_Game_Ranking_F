import { useEffect, useSyncExternalStore } from 'react';
import { Capacitor } from '@capacitor/core';
import { V } from '../../utils/cssUtils';
import { getBannerHeight, setBannerWanted, subscribeBannerHeight } from '../../ads/bannerAd';

const IS_NATIVE = Capacitor.isNativePlatform();

/**
 * 화면 맨 아래 광고 배너. 페이지의 마지막 요소로 둔다.
 *
 * 배너는 웹뷰 위에 뜨는 네이티브 뷰라 z-index로 가릴 수 없다 — 팝업이 열리면 hidden으로 숨긴다.
 * 광고 높이만큼 빈칸을 둬서 끝까지 내렸을 때 마지막 내용이 배너 위로 올라온다.
 * @param enabled 이 화면에 광고를 둘지 (첫 방문·연습 모드는 false)
 * @param hidden 팝업이 열려 잠깐 숨길지
 */
const BottomBannerAd = ({ enabled, hidden }) => {
  const height = useSyncExternalStore(subscribeBannerHeight, getBannerHeight);
  const visible = IS_NATIVE && enabled && !hidden;

  useEffect(() => {
    if (!visible) return;
    setBannerWanted(true);
    return () => setBannerWanted(false);
  }, [visible]);

  if (!IS_NATIVE || !enabled || height === 0) return null;
  return (
    <>
      <div style={{ height: height + 1 }} />
      <div style={{
        position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 10,
        height: `calc(${height + 1}px + env(safe-area-inset-bottom))`,
        backgroundColor: V('--th-card'), borderTop: '1px solid var(--th-border)',
      }} />
    </>
  );
};

export default BottomBannerAd;
