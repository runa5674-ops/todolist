export interface ThemePalette {
  background: string;
  card: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  inputBg: string;
  tabBg: string;
  tabBorder: string;
}

export const themes = {
  dark: {
    background: '#090d16',      // 아주 깊은 옵시디언 네이비
    card: '#131b2e',            // 미드나잇 블루 카드
    border: '#222f4d',          // 차분한 블루그레이 경계선
    textPrimary: '#f8fafc',     // 밝은 화이트
    textSecondary: '#94a3b8',   // 은색 회색
    textMuted: '#475569',       // 어두운 회색
    accent: '#3b82f6',          // 도저 블루
    inputBg: '#090d16',         // 입력란 배경
    tabBg: '#090d16',           // 탭바 배경
    tabBorder: '#131b2e',       // 탭바 상단 경계선
  } as ThemePalette,
  light: {
    background: '#f8fafc',      // 부드러운 화이트 그레이
    card: '#ffffff',            // 순백색 카드
    border: '#cbd5e1',          // 부드러운 슬레이트 보더
    textPrimary: '#0f172a',     // 깊은 다크 네이비 텍스트
    textSecondary: '#475569',   // 짙은 슬레이트 그레이
    textMuted: '#94a3b8',       // 연한 실버 그레이
    accent: '#2563eb',          // 로열 블루
    inputBg: '#f1f5f9',         // 밝은 인풋 배경
    tabBg: '#ffffff',           // 탭바 배경
    tabBorder: '#cbd5e1',       // 탭바 경계선
  } as ThemePalette,
};
