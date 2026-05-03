// 빌드 후 dist/에 정적 자산 복사
// 왜 별도 스크립트로 분리했는지: package.json의 build:web에 inline으로 두면
// 복사할 파일이 늘어날수록 가독성이 떨어지고 디버깅도 어려움.
//
// 추가 파일 복사가 필요할 때 이 배열에 [src, dest] 한 쌍을 추가하면 끝.

const fs = require('fs');
const path = require('path');

const filesToCopy = [
  // OG 이미지 (카카오톡 등 SNS 공유 미리보기)
  ['public/og-image.png', 'dist/og-image.png'],

  // 법적 문서 (Google Play 심사 + 사용자 접근용)
  ['public/legal/privacy.html', 'dist/legal/privacy.html'],
  ['public/legal/terms.html', 'dist/legal/terms.html'],
];

for (const [src, dest] of filesToCopy) {
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
  console.log(`Copied: ${src} → ${dest}`);
}
