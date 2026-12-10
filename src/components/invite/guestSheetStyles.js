// 게스트 시트·카드가 같이 쓰는 스타일
export const sheetButtonStyle = (disabled) => ({
  width: '100%', padding: 15, borderRadius: 50, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
  background: 'linear-gradient(135deg, #6B5CE7 0%, #7B8FF5 100%)', color: '#fff', fontWeight: 700, fontSize: 15,
  opacity: disabled ? 0.45 : 1,
});

export const errorTextStyle = { margin: '-6px 0 0', fontSize: 12, fontWeight: 600, color: '#dc2626' };
