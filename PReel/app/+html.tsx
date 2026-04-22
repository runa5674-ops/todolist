import { ScrollViewStyleReset } from 'expo-router/html';

// 웹 빌드 시 기본 HTML 템플릿
// 왜 필요한지: SPA라서 카카오톡/슬랙 크롤러가 JavaScript를 실행하지 않음
// → 초기 HTML에 OG 태그를 넣어야 링크 공유 미리보기가 표시됨
// 개인화된 OG (사용자별 이름/직군)는 Cloud Functions 도입 시 가능 (v2.0)
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />

        {/* 기본 SEO */}
        <title>PReel - 영상으로 나를 PR하세요</title>
        <meta name="description" content="취업준비생의 영상 PR 플랫폼. 링크 하나로 나를 소개하세요." />

        {/* Open Graph (카카오톡, 페이스북 등) */}
        <meta property="og:title" content="PReel - 영상으로 나를 PR하세요" />
        <meta property="og:description" content="취업준비생의 영상 PR 플랫폼. 링크 하나로 나를 소개하세요." />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="PReel" />
        <meta property="og:image" content="https://preel-643d5.web.app/og-image.png" />
        <meta property="og:image:width" content="1024" />
        <meta property="og:image:height" content="1024" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="PReel - 영상으로 나를 PR하세요" />
        <meta name="twitter:description" content="취업준비생의 영상 PR 플랫폼" />
        <meta name="twitter:image" content="https://preel-643d5.web.app/og-image.png" />

        {/* Expo Router 웹 스크롤 리셋 */}
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
