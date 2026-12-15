import { useState, useEffect, useRef } from 'react';
import { X, Bug, MessageSquare, Dices } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { AppLauncher } from '@capacitor/app-launcher';
import { V } from '../../utils/cssUtils';
import { useLanguage } from '../../i18n/LanguageContext';
import { getAppVersion } from '../../api/services/events';
import ConfirmDialog, { ConfirmDesc } from './ConfirmDialog';

const FEEDBACK_EMAIL = 'taecodev66@gmail.com';
const IS_NATIVE = Capacitor.isNativePlatform();
// iOS는 Keyboard resize "body"라 fixed 창이 키보드에 가린다. Android는 기기 확인 전이라 건드리지 않는다.
const LIFT_FOR_KEYBOARD = Capacitor.getPlatform() === 'ios';

/**
 * context가 없으면 프로필의 일반 피드백, 있으면 점수판 피드백이다.
 * context: { gameName, boardGameId } — 메일 제목·본문에 붙여 어느 점수판 얘기인지 알게 한다.
 * onSent(type): 메일 앱을 열었을 때 (실제 발송 여부는 앱이 모른다)
 * 앱에서는 열기 전에 mailto를 열 수 있는지 보고, 메일 앱이 없으면 팝업으로 「주소 복사」를 안내한다 (onSent 없음).
 */
const FeedbackModal = ({ onClose, context = null, onSent }) => {
  const { t } = useLanguage();
  const [type, setType] = useState('feedback');
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState(null);
  const [noMailApp, setNoMailApp] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const sentRef = useRef(false);

  // 키보드가 올라오면 창을 키보드 높이만큼 올린다
  useEffect(() => {
    if (!LIFT_FOR_KEYBOARD) return;
    const handles = [
      Keyboard.addListener('keyboardWillShow', (info) => setKeyboardHeight(info.keyboardHeight)),
      Keyboard.addListener('keyboardWillHide', () => setKeyboardHeight(0)),
    ];
    return () => handles.forEach((h) => h.then((l) => l.remove()));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  const buildMail = () => {
    if (!context) {
      return {
        subject: type === 'bug' ? '[Bug Report] BoardUp' : '[Feedback] BoardUp',
        body: message.trim(),
      };
    }
    const version = getAppVersion();
    const meta = [`— 점수판 ID: ${context.boardGameId}`, version && `— 앱: ${version}`].filter(Boolean).join('\n');
    return {
      subject: `${type === 'bug' ? '[점수판 버그]' : '[점수판 피드백]'} ${context.gameName}`,
      body: `${message.trim()}\n\n${meta}`,
    };
  };

  const canOpenMail = async () => {
    if (!IS_NATIVE) return true; // 웹은 알 수 없어 창 아래 「주소 복사」를 늘 둔다
    try {
      const { value } = await AppLauncher.canOpenUrl({ url: 'mailto:' });
      return value;
    } catch {
      return true;
    }
  };

  const handleSubmit = async () => {
    if (!message.trim()) return;
    if (!(await canOpenMail())) {
      document.activeElement?.blur(); // 키보드를 내리고 팝업을 띄운다
      setNoMailApp(true);
      return;
    }
    const { subject, body } = buildMail();
    window.open(`mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
    // 메일 앱이 안 열렸을 수 있어 점수판에선 창을 닫지 않는다 — 적은 글과 「주소 복사」를 남긴다.
    // SENT는 창을 한 번 열 때 한 번만 (여러 번 눌러도 전송 수가 부풀지 않게).
    if (!sentRef.current) {
      sentRef.current = true;
      onSent?.(type);
    }
    if (!context) onClose();
  };

  // 메일 앱이 없을 때: 웹은 창 아래 줄, 앱은 팝업에서 부른다.
  // 클립보드가 막힌 환경(비보안 컨텍스트)이면 주소를 토스트로 보여 줘 직접 적을 수 있게 한다.
  const handleCopyEmail = async () => {
    setNoMailApp(false);
    try {
      await navigator.clipboard.writeText(FEEDBACK_EMAIL);
      setToast(t('scoreSheet', 'feedbackEmailCopied'));
    } catch {
      setToast(FEEDBACK_EMAIL);
    }
  };

  // SE처럼 키보드 위 공간이 좁으면 입력칸을 줄인다 (667−260−20−12 = 375)
  const smallSpace = keyboardHeight > 0 && window.innerHeight - keyboardHeight < 460;

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 200 }}
      />
      <div style={{
        position: 'fixed', bottom: keyboardHeight, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 390, zIndex: 201, boxSizing: 'border-box',
        backgroundColor: V('--th-card'),
        borderRadius: '24px 24px 0 0',
        padding: `24px 20px ${keyboardHeight ? 16 : 36}px`,
        boxShadow: '0 -4px 32px rgba(0,0,0,0.18)',
        transition: 'bottom 0.25s, padding-bottom 0.25s',
        // 작은 폰: 키보드 위 남는 높이를 넘으면 창 안에서 스크롤
        ...(keyboardHeight && {
          maxHeight: `calc(${window.innerHeight - keyboardHeight - 12}px - env(safe-area-inset-top))`,
          overflowY: 'auto',
        }),
      }}>
        {toast && (
          <div style={{
            position: 'absolute', top: -52, left: '50%', transform: 'translateX(-50%)',
            backgroundColor: V('--th-text'), color: V('--th-card'),
            fontSize: 13, fontWeight: 600, padding: '10px 16px', borderRadius: 50,
            whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
          }}>
            {toast}
          </div>
        )}

        {/* Handle */}
        <div style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: V('--th-border'), margin: '0 auto 20px' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <span style={{ fontSize: 17, fontWeight: 800, color: V('--th-text') }}>
            {context ? t('scoreSheet', 'feedbackTitle') : t('profile', 'feedbackTitle')}
          </span>
          <button onClick={onClose} style={{ padding: 4, border: 'none', background: 'transparent', cursor: 'pointer', color: V('--th-text-sub') }}>
            <X size={20} />
          </button>
        </div>

        {/* 어느 점수판 의견인지 */}
        {context && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 12,
            backgroundColor: V('--th-bg'), border: `1px solid ${V('--th-border')}`,
            marginBottom: 16, fontSize: 13, color: V('--th-text-sub'),
          }}>
            <Dices size={16} style={{ flexShrink: 0 }} />
            <span>
              {t('scoreSheet', 'feedbackContextBefore')}
              <b style={{ color: V('--th-text'), fontWeight: 700 }}>{context.gameName}</b>
              {t('scoreSheet', 'feedbackContextAfter')}
            </span>
          </div>
        )}

        {/* Type toggle */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {[
            { key: 'feedback', icon: <MessageSquare size={14} />, label: t('profile', 'feedbackTypeFeedback') },
            { key: 'bug', icon: <Bug size={14} />, label: t('profile', 'feedbackTypeBug') },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setType(key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 16px', borderRadius: 50, fontSize: 13, fontWeight: 700,
                border: `1.5px solid ${type === key ? 'var(--th-primary)' : 'var(--th-border)'}`,
                backgroundColor: type === key ? 'var(--th-primary)' : 'transparent',
                color: type === key ? '#fff' : V('--th-text-sub'),
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              {icon}{label}
            </button>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={context ? t('scoreSheet', 'feedbackPlaceholder') : t('profile', 'feedbackPlaceholder')}
          autoFocus
          maxLength={1000}
          style={{
            width: '100%', minHeight: smallSpace ? 80 : 120, padding: '12px 14px', borderRadius: 14,
            fontSize: 14, lineHeight: 1.6, resize: 'none', outline: 'none',
            backgroundColor: V('--th-bg'), color: V('--th-text'),
            border: `1.5px solid var(--th-border)`, boxSizing: 'border-box',
            fontFamily: 'inherit',
          }}
        />
        <p style={{ fontSize: 11, color: V('--th-text-sub'), textAlign: 'right', margin: '4px 0 16px' }}>
          {message.length} / 1000
        </p>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!message.trim()}
          style={{
            width: '100%', padding: '13px 0', borderRadius: 50, border: 'none',
            fontSize: 14, fontWeight: 700,
            backgroundColor: 'var(--th-primary)', color: '#fff',
            opacity: message.trim() ? 1 : 0.4,
            cursor: message.trim() ? 'pointer' : 'not-allowed',
          }}
        >
          {t('profile', 'feedbackSubmit')}
        </button>

        {context && !IS_NATIVE && (
          <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: 12, color: V('--th-text-sub') }}>
            {t('scoreSheet', 'feedbackNoMailApp')}{' '}
            <button
              onClick={handleCopyEmail}
              style={{
                padding: 0, border: 'none', background: 'transparent', cursor: 'pointer',
                fontSize: 12, fontWeight: 600, color: V('--th-text'),
                textDecoration: 'underline', textUnderlineOffset: 2, fontFamily: 'inherit',
              }}
            >
              {t('scoreSheet', 'feedbackCopyEmail')}
            </button>
          </p>
        )}
      </div>

      {noMailApp && (
        <ConfirmDialog
          zIndex={210}
          title={t('scoreSheet', 'feedbackNoMailTitle')}
          cancelText={t('scoreSheet', 'feedbackNoMailClose')}
          confirmText={t('scoreSheet', 'feedbackCopyEmail')}
          confirmColor={V('--th-primary')}
          onClose={() => setNoMailApp(false)}
          onConfirm={handleCopyEmail}
        >
          <ConfirmDesc>{t('scoreSheet', 'feedbackNoMailDesc')}</ConfirmDesc>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', borderRadius: 12,
            backgroundColor: V('--th-bg'), border: `1px solid ${V('--th-border')}`,
            fontSize: 14, fontWeight: 600, color: V('--th-text'), wordBreak: 'break-all',
          }}>
            <MessageSquare size={16} style={{ flexShrink: 0, color: V('--th-text-sub') }} />
            <span>{FEEDBACK_EMAIL}</span>
          </div>
        </ConfirmDialog>
      )}
    </>
  );
};

export default FeedbackModal;
