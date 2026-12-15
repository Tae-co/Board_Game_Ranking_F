import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { V } from '../../utils/cssUtils';
import { hasOnlyAllowedNicknameChars } from '../../utils/nickname';
import { sheetButtonStyle, errorTextStyle } from './guestSheetStyles';

// iOS는 Keyboard resize "body"라 fixed 시트가 키보드에 가린다 (SeasonEditModal·FeedbackModal과 같은 처리, QA guest-player 8)
const LIFT_FOR_KEYBOARD = Capacitor.getPlatform() === 'ios';

// focusRef: 열리자마자 키보드를 띄울 입력칸. autoFocus를 쓰면 키보드 리스너가 붙기 전에 키보드가 떠서
// 시트가 안 올라간다 (QA guest-player iPhone SE). 리스너가 붙은 뒤에 focus 한다
export const BottomSheet = ({ onClose, busy, focusRef, children }) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    if (!LIFT_FOR_KEYBOARD) {
      focusRef?.current?.focus();
      return;
    }
    let cancelled = false;
    const handles = [
      Keyboard.addListener('keyboardWillShow', (info) => setKeyboardHeight(info.keyboardHeight)),
      Keyboard.addListener('keyboardWillHide', () => setKeyboardHeight(0)),
    ];
    Promise.all(handles).then(() => { if (!cancelled) focusRef?.current?.focus(); });
    return () => { cancelled = true; handles.forEach((h) => h.then((l) => l.remove())); };
  }, [focusRef]);

  return (
  <div
    onClick={busy ? undefined : onClose}
    style={{
      position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 60, display: 'flex', alignItems: 'flex-end',
      paddingBottom: keyboardHeight, boxSizing: 'border-box', transition: 'padding-bottom 0.25s',
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%', maxWidth: 390, margin: '0 auto', boxSizing: 'border-box',
        backgroundColor: V('--th-card'), borderRadius: '20px 20px 0 0',
        padding: '24px 20px calc(32px + env(safe-area-inset-bottom))',
        display: 'flex', flexDirection: 'column', gap: 12,
      }}
    >
      {children}
    </div>
  </div>
  );
};

const NAME_MIN = 2;
const NAME_MAX = 20;
const isValidName = (name) => name.length >= NAME_MIN && name.length <= NAME_MAX && hasOnlyAllowedNicknameChars(name);

/** 게스트 추가 시트. 추가하면 바로 선택된다(부모가 처리). 서버 오류 코드로 이름 중복·형식을 가른다 */
const GuestAddSheet = ({ onClose, onAdd, busy, t }) => {
  const inputRef = useRef(null);
  const [name, setName] = useState('');
  const [error, setError] = useState(null); // 'nameTaken' | 'nameIsMember' | 'nameInvalid' | 'saveFailed'
  const trimmed = name.trim();
  const showInvalid = trimmed.length > 0 && !isValidName(trimmed);
  const disabled = busy || !isValidName(trimmed) || error === 'nameTaken' || error === 'nameIsMember';

  const submit = async () => {
    if (disabled) return;
    try {
      await onAdd(trimmed);
    } catch (err) {
      const code = err?.response?.data?.code;
      setError(code === 'GUEST_NAME_TAKEN' ? 'nameTaken'
        : code === 'GUEST_NAME_IS_MEMBER' ? 'nameIsMember'
          : code === 'GUEST_NAME_INVALID' ? 'nameInvalid' : 'saveFailed');
    }
  };

  const message = error ?? (showInvalid ? 'nameInvalid' : null);

  return (
    <BottomSheet onClose={onClose} busy={busy} focusRef={inputRef}>
      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: V('--th-text') }}>{t('guest', 'addTitle')}</h3>
      <p style={{ margin: 0, fontSize: 13, color: V('--th-text-sub'), lineHeight: 1.55 }}>{t('guest', 'addDesc')}</p>
      <input
        value={name}
        onChange={(e) => { setName(e.target.value); setError(null); }}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder={t('guest', 'addPlaceholder')}
        maxLength={NAME_MAX}
        ref={inputRef}
        style={{
          padding: '13px 14px', borderRadius: 12, fontSize: 15, fontWeight: 600, outline: 'none', boxSizing: 'border-box', width: '100%',
          backgroundColor: V('--th-bg'), color: V('--th-text'),
          border: `1.5px solid ${message ? '#dc2626' : 'var(--th-primary)'}`,
        }}
      />
      {message && <p style={errorTextStyle}>{t('guest', message)}</p>}
      <div style={{
        borderRadius: 12, padding: '12px 14px', fontSize: 12, fontWeight: 600, lineHeight: 1.7, color: V('--th-text'),
        backgroundColor: 'color-mix(in srgb, var(--th-primary) 10%, transparent)',
      }}>
        · {t('guest', 'addInfoScore')}<br />· {t('guest', 'addInfoClaim')}
      </div>
      <button onClick={submit} disabled={disabled} style={sheetButtonStyle(disabled)}>
        {busy ? t('guest', 'adding') : t('guest', 'addButton')}
      </button>
    </BottomSheet>
  );
};

export default GuestAddSheet;
