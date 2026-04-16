// PReel Firestore 진단 스크립트
// 사용법: npm run diagnose
//
// .env에 DIAGNOSE_EMAIL / DIAGNOSE_PASSWORD를 추가해야 동작함
// (앱에서 로그인한 계정의 이메일/비밀번호)

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// .env 파일을 읽어 객체로 파싱
const envPath = path.join(__dirname, '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split(/\r?\n/).forEach((line) => {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return;
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx === -1) return;
  const key = trimmed.slice(0, eqIdx).trim();
  const value = trimmed.slice(eqIdx + 1).trim();
  env[key] = value;
});

// Firebase 초기화 (앱과 동일한 설정 사용)
const firebaseConfig = {
  apiKey: env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const email = env.DIAGNOSE_EMAIL;
const password = env.DIAGNOSE_PASSWORD;

if (!email || !password) {
  console.error('❌ .env에 진단용 계정 정보가 없습니다');
  console.error('   다음 두 줄을 .env에 추가하세요:');
  console.error('   DIAGNOSE_EMAIL=본인_이메일');
  console.error('   DIAGNOSE_PASSWORD=본인_비밀번호');
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function main() {
  console.log('🔐 로그인 중...');
  await signInWithEmailAndPassword(auth, email, password);
  console.log(`✅ 로그인 성공 (${email})\n`);

  // users 컬렉션 조회
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📋 users 컬렉션');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const usersSnapshot = await getDocs(collection(db, 'users'));
  if (usersSnapshot.empty) {
    console.log('⚠️  유저가 없습니다.\n');
  } else {
    console.log(`총 ${usersSnapshot.size}명\n`);
    usersSnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`  UID: ${doc.id}`);
      console.log(`  이름: ${data.name}`);
      console.log(`  한줄소개: ${data.headline}`);
      console.log(`  직군: ${data.jobCategory}`);
      console.log(`  linkId: "${data.linkId}"  ← 웹 열람 URL: /${data.linkId}`);
      console.log(`  영상 개수: ${data.videoCount ?? 0}`);
      console.log('  ─────────────────────────');
    });
    console.log('');
  }

  // videos 컬렉션 조회
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎬 videos 컬렉션');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const videosSnapshot = await getDocs(collection(db, 'videos'));
  if (videosSnapshot.empty) {
    console.log('⚠️  영상이 없습니다.\n');
  } else {
    console.log(`총 ${videosSnapshot.size}개\n`);
    videosSnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`  ID: ${doc.id}`);
      console.log(`  제목: ${data.title}`);
      console.log(`  소유자(userId): ${data.userId}`);
      console.log(`  길이: ${data.duration}초`);
      console.log(`  순서(order): ${data.order}`);
      console.log('  ─────────────────────────');
    });
    console.log('');
  }

  console.log('✅ 진단 완료');
  process.exit(0);
}

main().catch((err) => {
  console.error('\n❌ 오류 발생:', err.code || err.message);
  if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
    console.error('   → .env의 DIAGNOSE_EMAIL / DIAGNOSE_PASSWORD를 확인하세요');
  }
  process.exit(1);
});
