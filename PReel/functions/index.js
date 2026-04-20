// PReel 동적 OG 태그 렌더링 Cloud Function (Firebase Functions v2)
// linkId 기반으로 Firestore에서 프로필을 조회해 개인화된 미리보기 HTML을 반환한다.
//
// 왜 필요한지: SPA는 빌드 시점에 linkId를 모르므로 정적 OG 태그만 가능
// → 크롤러가 방문할 때마다 서버에서 동적으로 OG 태그를 생성해야 함
//
// 왜 v2 사용: invoker: 'public' 옵션으로 공개 호출을 코드에서 명시 (IAM 수동 설정 불필요)

const { onRequest } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();

// Hosting URL (함수에서 정적 index.html을 가져올 때 사용)
const HOSTING_URL = 'https://preel-643d5.web.app';

// linkId 유효성 검사 (영문 소문자 + 숫자, 3~20자)
const isValidLinkId = (value) => /^[a-z0-9]{3,20}$/.test(value);

// HTML 특수문자 이스케이프 (XSS 방지)
const escapeHtml = (text) => {
  return String(text).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
};

// Firestore에서 linkId로 프로필 조회
const getProfileByLinkId = async (linkId) => {
  if (!isValidLinkId(linkId)) return null;

  try {
    const snapshot = await admin
      .firestore()
      .collection('users')
      .where('linkId', '==', linkId)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    return snapshot.docs[0].data();
  } catch (err) {
    console.error('[OG] 프로필 조회 실패:', err);
    return null;
  }
};

// 정적 index.html 템플릿 캐시 (5분)
// 왜 캐시하는지: 매 요청마다 fetch하면 느리고 비용 발생
let cachedTemplate = null;
let cacheExpiry = 0;

const getIndexTemplate = async () => {
  const now = Date.now();
  if (cachedTemplate && now < cacheExpiry) {
    return cachedTemplate;
  }

  try {
    const response = await fetch(`${HOSTING_URL}/index.html`);
    if (!response.ok) throw new Error(`status ${response.status}`);
    cachedTemplate = await response.text();
    cacheExpiry = now + 5 * 60 * 1000; // 5분
    return cachedTemplate;
  } catch (err) {
    console.error('[OG] 템플릿 fetch 실패:', err);
    return null;
  }
};

// 템플릿 fetch 실패 시 폴백용 최소 HTML
const buildFallbackHtml = (ogTitle, ogDescription) => {
  const safeTitle = escapeHtml(ogTitle);
  const safeDesc = escapeHtml(ogDescription);
  return `<!DOCTYPE html>
<html lang="ko"><head>
<meta charset="utf-8"/>
<title>${safeTitle}</title>
<meta name="description" content="${safeDesc}"/>
<meta property="og:title" content="${safeTitle}"/>
<meta property="og:description" content="${safeDesc}"/>
<meta property="og:type" content="profile"/>
<meta property="og:site_name" content="PReel"/>
<meta name="twitter:card" content="summary"/>
<meta name="twitter:title" content="${safeTitle}"/>
<meta name="twitter:description" content="${safeDesc}"/>
<script>window.location.href='/';</script>
</head><body></body></html>`;
};

// v2 HTTP 함수: invoker: 'public'으로 누구나 호출 가능 (크롤러, Hosting rewrite 모두)
exports.renderProfile = onRequest(
  { invoker: 'public', region: 'us-central1' },
  async (req, res) => {
    // URL 경로에서 linkId 추출 (예: "/parkjoonhyun" → "parkjoonhyun")
    const linkId = req.path.replace(/^\//, '').replace(/\/$/, '');

    // 기본 OG (프로필 없거나 조회 실패 시)
    let ogTitle = 'PReel - 영상으로 나를 PR하세요';
    let ogDescription = '취업준비생의 영상 PR 플랫폼. 링크 하나로 나를 소개하세요.';

    const profile = await getProfileByLinkId(linkId);

    if (profile) {
      ogTitle = `${profile.name} - PReel`;
      const categories = [profile.jobCategory, profile.jobCategorySub]
        .filter(Boolean)
        .join(' · ');
      ogDescription = `${profile.headline}${categories ? ' | ' + categories : ''}`;
    }

    // 정적 SPA index.html을 가져와 OG 태그만 교체
    const template = await getIndexTemplate();

    // 템플릿 없으면 폴백
    if (!template) {
      res.set('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(buildFallbackHtml(ogTitle, ogDescription));
    }

    const safeTitle = escapeHtml(ogTitle);
    const safeDesc = escapeHtml(ogDescription);

    // HTML의 기존 OG 태그들을 개인화된 값으로 교체
    let html = template
      .replace(
        /<title[^>]*>[^<]*<\/title>/g,
        `<title>${safeTitle}</title>`
      )
      .replace(
        /<meta name="description"[^/>]*\/?>/g,
        `<meta name="description" content="${safeDesc}"/>`
      )
      .replace(
        /<meta property="og:title"[^/>]*\/?>/g,
        `<meta property="og:title" content="${safeTitle}"/>`
      )
      .replace(
        /<meta property="og:description"[^/>]*\/?>/g,
        `<meta property="og:description" content="${safeDesc}"/>`
      )
      .replace(
        /<meta name="twitter:title"[^/>]*\/?>/g,
        `<meta name="twitter:title" content="${safeTitle}"/>`
      )
      .replace(
        /<meta name="twitter:description"[^/>]*\/?>/g,
        `<meta name="twitter:description" content="${safeDesc}"/>`
      );

    // 캐시 헤더: 5분간 CDN 캐시
    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).send(html);
  }
);
