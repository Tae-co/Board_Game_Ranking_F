import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { V } from '../../utils/cssUtils';
import SeasonFields from '../shared/SeasonFields';
import { isSeasonInputValid, seasonLabel } from '../../utils/seasonUtils';
import { useApiErrorMessage } from '../../hooks/useApiErrorMessage';

// iOS는 Keyboard resize "body"라 fixed 창이 키보드에 가린다 (FeedbackModal과 같은 처리)
const LIFT_FOR_KEYBOARD = Capacitor.getPlatform() === 'ios';

/**
 * 호스트 전용 — 진행 중 시즌의 이름·종료일 수정 (plan-season-reset §22).
 * 끝난 시즌은 기록이라 고칠 수 없고, 종료일은 내일 이후만 된다.
 */
const SeasonEditModal = ({ season, region, onClose, onSave, t }) => {
  const errorText = useApiErrorMessage();
  // 자동 연장된 시즌은 이름이 비어 있다 — 화면에 보이던 "시즌 N"을 그대로 채워 준다.
  const [name, setName] = useState(() => seasonLabel(season, t));
  const [endDate, setEndDate] = useState(season.endDate);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  // 저장은 잠그지 않는다 — 비었거나 종료일이 이르면 누를 때 칸 아래 문구만 보이고 서버는 부르지 않는다
  const [showErrors, setShowErrors] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // 키보드가 올라오면 키보드 위 공간의 가운데로 창을 올린다 — 「저장」이 가리지 않게
  useEffect(() => {
    if (!LIFT_FOR_KEYBOARD) return;
    const handles = [
      Keyboard.addListener('keyboardWillShow', (info) => setKeyboardHeight(info.keyboardHeight)),
      Keyboard.addListener('keyboardWillHide', () => setKeyboardHeight(0)),
    ];
    return () => handles.forEach((h) => h.then((l) => l.remove()));
  }, []);

  const valid = isSeasonInputValid(name, endDate, region);

  const handleSave = async () => {
    if (saving) return;
    if (!valid) {
      setShowErrors(true);
      return;
    }
    setSaving(true);
    setError('');
    try {
      // 자동 연장 시즌의 "시즌 N"을 그대로 두고 날짜만 바꾸면 이름은 보내지 않는다 — 보내면 지금 화면 언어의
      // 문구가 이름으로 박혀 다른 언어 사용자에게도 그대로 보인다. 서버는 null이면 이름을 건드리지 않는다.
      const untouchedAutoName = !season.name && name.trim() === seasonLabel(season, t);
      await onSave({ name: untouchedAutoName ? null : name.trim(), endDate });
      onClose();
    } catch (err) {
      setError(errorText(err, t('season', 'seasonSaveFailed')));
      setSaving(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 110, paddingBottom: keyboardHeight, boxSizing: 'border-box', transition: 'padding-bottom 0.25s' }}>
      <div style={{ borderRadius: 16, padding: 24, margin: '0 16px', width: '100%', maxWidth: 340, backgroundColor: V('--th-card'), border: `1px solid ${V('--th-border')}`, boxSizing: 'border-box' }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: V('--th-text'), margin: '0 0 16px' }}>{t('season', 'editSeason')}</h3>
        <SeasonFields
          name={name}
          setName={setName}
          endDate={endDate}
          setEndDate={setEndDate}
          region={region}
          t={t}
          showErrors={showErrors}
        />
        {error && <p style={{ fontSize: 12, color: '#dc2626', margin: '12px 0 0' }}>{error}</p>}
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 10, borderRadius: 24, fontSize: 13, fontWeight: 700, backgroundColor: V('--th-bg'), color: V('--th-text-sub'), border: `1px solid ${V('--th-border')}`, cursor: 'pointer' }}>
            {t('common', 'cancel')}
          </button>
          <button onClick={handleSave} disabled={saving} style={{ flex: 1, padding: 10, borderRadius: 24, fontSize: 13, fontWeight: 700, backgroundColor: V('--th-primary'), color: '#fff', border: 'none', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.5 : 1 }}>
            {saving ? t('ranking', 'saving') : t('ranking', 'save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeasonEditModal;
