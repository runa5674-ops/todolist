import { TextStyle } from 'react-native';

// PReel 타이포그래피 시스템
// 왜 의미 기반 명명을 쓰는지: "title", "body" 같은 이름이 어디에 쓸지 명확해서
// 1인 개발 시 매번 폰트 크기를 고민하지 않아도 됨.
//
// 사용 규칙:
// - 화면 메인 타이틀 (회원가입, 프로필 작성 등) → Typography.title
// - 화면 헤더, 섹션 타이틀, 슬라이드 타이틀 → Typography.heading
// - 서브 타이틀, 강조 본문, 입력 필드 텍스트 → Typography.subheading
// - 일반 본문, 카드 제목 → Typography.body
// - 폼 라벨, 버튼 레이블 → Typography.label
// - 도움말, 에러, 메타 정보 → Typography.caption
// - 매우 작은 라벨 (탭바 라벨, 인디케이터) → Typography.small
//
// 색상은 typography에 포함하지 않음.
// 왜 분리했는지: 같은 크기여도 위치/맥락에 따라 색상이 달라야 함 (예: 제목 = textPrimary,
// 보조 정보 = textSecondary). 사용처에서 Colors.textXxx를 별도로 지정한다.

export const Typography = {
  title: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 18,
  },
  small: {
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 16,
  },
} as const satisfies Record<string, TextStyle>;

// 폰트 굵기 상수 (Typography 객체에 포함되지 않은 특수 텍스트용)
// 사용 예: 로그인 화면의 큰 PReel 로고(40px)처럼 시스템에 없는 크기
export const FontWeight = {
  regular: '400',
  medium: '600',
  bold: '700',
} as const;

// 텍스트 색상 사용 가이드 (가이드용 주석 — 코드 동작 영향 없음)
//
// Colors.textPrimary   → 본문 메인 텍스트, 헤더 타이틀, 입력값
// Colors.textSecondary → 부제목, 도움말, 본문 안의 보조 정보
// Colors.textTertiary  → 메타 정보(카운트, 날짜), placeholder, 매우 흐릿한 보조
// Colors.textWhite     → 어두운 배경 위 텍스트 (모달, 토스트, 칩)
// Colors.error         → 에러 메시지, 위험 액션 (로그아웃 등)
// Colors.primary       → 강조 텍스트, 링크, 활성 상태
