import { Capacitor } from '@capacitor/core';
import {
  AdMob, AdmobConsentStatus, BannerAdPluginEvents, BannerAdPosition, BannerAdSize,
} from '@capacitor-community/admob';

// Android는 아직 구글 공식 테스트 광고다. AdMob에서 Android 광고 단위를 만들면 바꾼다.
// 앱 ID는 AndroidManifest.xml · Info.plist에 있다.
const AD_UNIT_ID = {
  android: 'ca-app-pub-3940256099942544/9214589741',
  ios: 'ca-app-pub-5497263377524736/9205528752',
}[Capacitor.getPlatform()];

let wanted = false;      // 지금 화면이 배너를 원하는가
let requested = false;   // showBanner를 부른 뒤 실패하지 않았는가
let loaded = false;
let shown = false;       // 네이티브 배너가 지금 보이는가
let height = 0;          // 광고가 차지하는 높이. 팝업 때문에 잠깐 숨겨도 그대로 둬야 화면이 출렁이지 않는다
let listening = null;
let ready = null;
// 페이지가 새로고침되면 이전 배너가 네이티브에 남아, 광고 없는 화면의 버튼까지 가린다.
// 어느 화면에서 시작하든 먼저 지우도록 App.jsx가 이 파일을 불러온다
let queue = Capacitor.isNativePlatform() ? AdMob.removeBanner().catch(() => {}) : Promise.resolve();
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

const listen = async () => {
  await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size) => {
    if (size.height > 0) setHeight(size.height); // 숨길 때도 0이 온다
  });
  await AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
    loaded = true;
    shown = true;
    // iOS는 로딩이 끝나는 순간 배너를 붙인다 — 그 사이 팝업이 열렸거나 화면을 떠났으면 다시 숨긴다
    sync();
  });
  await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => {
    requested = false;
    loaded = false;
    setHeight(0);
  });
};

const prepare = async () => {
  // 동의를 나중에 바꿀 메뉴까지 둬야 하는 지역(유럽 등)에서는 광고를 띄우지 않는다 — 앱에 그 메뉴가 없다
  let consent = await AdMob.requestConsentInfo();
  if (consent.privacyOptionsRequirementStatus !== 'NOT_REQUIRED') return false;
  // AdMob에서 iOS 추적 안내창을 만들어 두면 유럽이 아니어도 REQUIRED로 온다
  if (consent.status === AdmobConsentStatus.REQUIRED) consent = await AdMob.showConsentForm();
  if (!consent.canRequestAds) return false;

  await AdMob.requestTrackingAuthorization(); // iOS 추적 허용 팝업. 거절해도 일반 광고는 나온다
  await AdMob.initialize();
  return true;
};

const apply = async () => {
  try {
    if (loaded) {
      if (shown === wanted) return;
      shown = wanted;
      await (wanted ? AdMob.resumeBanner() : AdMob.hideBanner());
      return;
    }
    if (!wanted || requested) return;
    await (listening ??= listen());
    ready ??= await prepare(); // 인터넷이 없어 실패하면 비워 둔 채 다음 화면에서 다시 시도한다
    if (!ready || !wanted || requested) return;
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

// 한 번에 하나씩 보낸다 — iOS 플러그인은 hide 직후 resume을 부르면 순서를 뒤집어 처리해 배너가 숨은 채 남는다
const sync = () => { queue = queue.then(apply); };

export const setBannerWanted = (next) => {
  if (wanted === next) return;
  wanted = next;
  sync();
};
