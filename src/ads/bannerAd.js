import { Capacitor } from '@capacitor/core';
import {
  AdMob, AdmobConsentStatus, BannerAdPluginEvents, BannerAdPosition, BannerAdSize,
} from '@capacitor-community/admob';

// 지금은 구글 공식 테스트 광고다. AdMob에서 광고 단위를 만들면 여기와
// AndroidManifest.xml · Info.plist의 앱 ID를 함께 바꾼다.
const AD_UNIT_ID = {
  android: 'ca-app-pub-3940256099942544/9214589741',
  ios: 'ca-app-pub-3940256099942544/2435281174',
}[Capacitor.getPlatform()];

let wanted = false;      // 지금 화면이 배너를 원하는가
let requested = false;   // showBanner를 부른 뒤 실패하지 않았는가
let loaded = false;
let height = 0;          // 광고가 차지하는 높이. 팝업 때문에 잠깐 숨겨도 그대로 둬야 화면이 출렁이지 않는다
let ready = null;
const listeners = new Set();

const setHeight = (next) => {
  if (height === next) return;
  height = next;
  listeners.forEach(l => l());
};

export const subscribeBannerHeight = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getBannerHeight = () => height;

const prepare = async () => {
  await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size) => {
    if (size.height > 0) setHeight(size.height); // 숨길 때도 0이 온다
  });
  await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
    loaded = true;
    // iOS는 로딩이 끝나는 순간 배너를 붙인다 — 그 사이 팝업이 열렸거나 화면을 떠났으면 다시 숨긴다
    apply();
  });
  await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
    requested = false;
    loaded = false;
    setHeight(0);
  });

  // 광고 동의가 법으로 필요한 지역(유럽 등)에서는 광고를 띄우지 않는다
  const consent = await AdMob.requestConsentInfo();
  if (consent.status !== AdmobConsentStatus.NOT_REQUIRED) return false;

  await AdMob.requestTrackingAuthorization(); // iOS 추적 허용 팝업. 거절해도 일반 광고는 나온다
  await AdMob.initialize();
  return true;
};

const apply = async () => {
  try {
    if (loaded) {
      await (wanted ? AdMob.resumeBanner() : AdMob.hideBanner());
      return;
    }
    if (!wanted || requested) return;
    ready ??= prepare();
    if (!(await ready) || !wanted || requested) return;
    requested = true;
    await AdMob.showBanner({
      adId: AD_UNIT_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
    });
  } catch (e) {
    // 광고가 안 떠도 앱은 그대로 써야 한다
    console.warn('[ad] banner', e);
  }
};

export const setBannerWanted = (next) => {
  if (wanted === next) return;
  wanted = next;
  apply();
};
