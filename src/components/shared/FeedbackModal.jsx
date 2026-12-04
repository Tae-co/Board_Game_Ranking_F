import { useState, useEffect, useRef } from 'react';
import { X, Bug, MessageSquare, Dices } from 'lucide-react';
import { V } from '../../utils/cssUtils';
import { useLanguage } from '../../i18n/LanguageContext';
import { getAppVersion } from '../../api/services/events';

const FEEDBACK_EMAIL = 'taecodev66@gmail.com';

/**
 * context가 없으면 프로필의 일반 피드백, 있으면 점수판 피드백이다.
 * context: { gameName, boardGameId } — 메일 제목·본문에 붙여 어느 점수판 얘기인지 알게 한다.
 * onSent(type): 메일 앱을 열었을 때 (실제 발송 여부는 앱이 모른다)
 */
const FeedbackModal = ({ onClose, context = null, onSent }) => {
  const { t } = useLanguage();
  const [type, setType] = useState('feedback');
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState(null);
  const sentRef = useRef(false);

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

  const handleSubmit = () => {
    if (!message.trim()) return;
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

  // 메일 앱이 없는 폰 대비. 앱은 메일 앱이 열렸는지 알 수 없어서 늘 보여 준다.
  // 클립보드가 막힌 환경(비보안 컨텍스트)이면 주소를 토스트로 보여 줘 직접 적을 수 있게 한다.
  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(FEEDBACK_EMAIL);
      setToast(t('scoreSheet', 'feedbackEmailCopied'));
    } catch {
      setToast(FEEDBACK_EMAIL);
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 200 }}
      />
      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 390, zIndex: 201,
        backgroundColor: V('--th-card'),
        borderRadius: '24px 24px 0 0',
        padding: '24px 20px 36px',
        boxShadow: '0 -4px 32px rgba(0,0,0,0.18)',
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
            width: '100%', minHeight: 120, padding: '12px 14px', borderRadius: 14,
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

        {context && (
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
    </>
  );
};

export default FeedbackModal;
