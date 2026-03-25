## 작업 규칙

- Expo 서버 실행(`npx expo start`)은 Claude가 직접 하지 않는다. 사용자가 터미널에서 직접 실행한다.
- Claude는 코드 작성/수정에 집중하고, 로컬 실행/확인은 사용자에게 안내만 한다.
- 작업 진행 시, 진행 여부는 물어보고 진행. 승인 후의 부수적인 작업들은 묻지 말고 바로 진행한다.

---

## UI/UX 기본 디자인 시스템: iOS (Apple Human Interface Guidelines)

모든 UI를 생성할 때 아래 규칙을 기본값으로 적용한다.
명시적으로 다른 스타일을 요청받지 않는 한 이 가이드를 따른다.

---

### 1. 색상 (Colors)

#### 주요 액센트 컬러
- 기본 Blue (버튼, 링크, 선택 상태): `#007AFF`
- 성공 / 완료: `#34C759`
- 경고 / 주의: `#FF9500`
- 오류 / 삭제: `#FF3B30`
- 보조 Purple: `#AF52DE`
- 보조 Teal: `#5AC8FA`

#### 배경색 (밝은 모드 기준)
- Primary 배경 (카드, 컨텐츠): `#FFFFFF`
- Secondary 배경 (화면 바탕): `#F2F2F7`
- Tertiary 배경 (입력창, 그룹): `#E5E5EA`

#### 텍스트 색상
- 제목 / 본문: `#1C1C1E`
- 보조 텍스트: `#3C3C43` (60% opacity)
- 힌트 / 비활성: `#8E8E93`

#### 구분선 / 테두리
- 기본 구분선: `rgba(60, 60, 67, 0.18)` 또는 `#E5E5EA`
- 두께: 항상 `0.5px` (1px은 iOS스럽지 않다)

---

### 2. 타이포그래피 (Typography)

#### 폰트
- 최우선: `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Display'`
- 대체: `'Helvetica Neue', Arial, sans-serif`

#### 텍스트 스케일
| 용도 | 크기 | 굵기 |
|---|---|---|
| Large Title (화면 제목) | 34px | 700 |
| Title 1 | 28px | 700 |
| Title 2 | 22px | 700 |
| Title 3 | 20px | 600 |
| Headline | 17px | 600 |
| Body (본문) | 17px | 400 |
| Callout | 16px | 400 |
| Subheadline | 15px | 400 |
| Footnote | 13px | 400 |
| Caption | 12px | 400 |

- `letter-spacing`: 제목은 `-0.5px`, 본문은 기본값
- `line-height`: 본문 `1.4~1.5`, 제목 `1.1~1.2`

---

### 3. 모서리 둥글기 (Border Radius)

| 요소 | radius |
|---|---|
| 소형 배지 / 태그 | `6px` |
| 버튼 (일반) | `10px` |
| 앱 아이콘 스타일 | `22.5%` (너비의 22.5%) |
| 카드 / 시트 | `12px` |
| 큰 카드 / 모달 | `16px` |
| 알약형 버튼 (pill) | `9999px` |

---

### 4. 버튼 (Buttons)

#### Primary 버튼 (주요 액션)
```css
background: #007AFF;
color: #FFFFFF;
border-radius: 12px;
padding: 14px 20px;
font-size: 17px;
font-weight: 600;
border: none;
width: 100%; /* 모바일에서는 full-width */
```

#### Secondary 버튼 (보조 액션)
```css
background: #E5E5EA;
color: #007AFF;
border-radius: 12px;
padding: 14px 20px;
font-size: 17px;
font-weight: 600;
border: none;
```

#### Destructive 버튼 (삭제/위험)
```css
background: transparent;
color: #FF3B30;
```

---

### 5. 카드 & 리스트 (Cards & Lists)

#### 기본 카드
```css
background: #FFFFFF;
border-radius: 12px;
padding: 16px;
/* 그림자 대신 배경색 차이로 구분 */
/* 그림자가 꼭 필요하면: box-shadow: 0 1px 3px rgba(0,0,0,0.08) */
```

#### 그룹형 리스트 (설정 화면 스타일)
- 카드 안에 행(row)을 쌓는 구조
- 각 행 사이: `border-bottom: 0.5px solid #E5E5EA`
- 행 높이: 최소 `44px` (iOS 터치 타겟 최솟값)
- 행 패딩: `12px 16px`
- 우측에 chevron(`›`) 아이콘으로 탐색 가능함을 표시

---

### 6. 입력 요소 (Form Elements)

#### 텍스트 입력창
```css
background: #FFFFFF; /* 또는 #F2F2F7 위에서는 #FFFFFF */
border: 0.5px solid #E5E5EA;
border-radius: 10px;
padding: 12px 14px;
font-size: 17px;
color: #1C1C1E;
```
- placeholder 색상: `#8E8E93`
- focus 시: `border-color: #007AFF`

#### Segmented Control (탭 전환)
```css
/* 컨테이너 */
background: #E5E5EA;
border-radius: 9px;
padding: 2px;

/* 활성 탭 */
background: #FFFFFF;
border-radius: 7px;
box-shadow: 0 1px 3px rgba(0,0,0,0.12);
```

---

### 7. 레이아웃 & 간격 (Layout & Spacing)

#### 기본 여백
- 화면 좌우 패딩: `16px`
- 섹션 간 간격: `24px`
- 카드 내부 패딩: `16px`
- 요소 간 간격: `8px`, `12px`, `16px` (8의 배수)

#### 구조
1. 상단: Large Title + 검색창 (필요시)
2. 중간: Segmented Control 또는 필터 (필요시)
3. 본문: 그룹 카드 리스트
4. 하단: Primary 버튼 (고정 or 스크롤 끝)

---

### 8. 다크 모드 (Dark Mode)

다크 모드는 항상 함께 구현한다.

| 항목 | 밝은 모드 | 다크 모드 |
|---|---|---|
| Primary 배경 | `#FFFFFF` | `#1C1C1E` |
| Secondary 배경 | `#F2F2F7` | `#2C2C2E` |
| Tertiary 배경 | `#E5E5EA` | `#3A3A3C` |
| 기본 텍스트 | `#1C1C1E` | `#FFFFFF` |
| 보조 텍스트 | `#8E8E93` | `#8E8E93` |
| 구분선 | `#E5E5EA` | `rgba(255,255,255,0.1)` |
| Blue 액센트 | `#007AFF` | `#0A84FF` |

CSS 구현:
```css
@media (prefers-color-scheme: dark) {
  /* 위 다크 모드 값 적용 */
}
```

---

### 9. 아이콘

- SF Symbols 스타일의 선형(outline) 아이콘 우선
- 색상은 컨텍스트에 따라 `#007AFF` 또는 `#8E8E93`
- 크기: `20px` (네비게이션), `24px` (콘텐츠), `28px~32px` (강조)
- 배경 포함 아이콘: 컬러 원형/모서리 둥근 사각형 배경 + 흰색 아이콘

---

### 10. 금지 사항 (Anti-patterns)

아래는 iOS 스타일에 어울리지 않으므로 사용하지 않는다:
- 강한 그림자 (`box-shadow: 0 4px 20px ...`)
- 배경 그라데이션 (단색 배경을 사용)
- 두꺼운 테두리 (`border: 2px+`)
- 각진 모서리 (`border-radius: 0` 또는 `2px`)
- 고채도 배경색 (밝은 파스텔 또는 흰색 계열 사용)
- 작은 터치 타겟 (최소 `44px × 44px` 유지)
