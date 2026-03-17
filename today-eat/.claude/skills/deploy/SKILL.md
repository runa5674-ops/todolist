---
name: deploy
description: Firebase 배포 전 체크리스트를 실행합니다. 배포 전에 사용하세요.
argument-hint: "[functions|hosting|rules|all]"
---

# Firebase 배포 체크리스트

배포 대상: $ARGUMENTS (기본: all)

## 1단계: 사전 점검
- [ ] `.env` / API 키가 커밋에 포함되지 않았는지 확인
- [ ] `git status`로 커밋되지 않은 변경사항 확인
- [ ] 테스트 통과 여부 확인 (`npm test`)

## 2단계: Firebase 설정 확인
- [ ] `firebase.json` 설정 검토
- [ ] `firestore.rules` 보안 규칙 검토
- [ ] Cloud Functions 환경 변수 설정 확인 (`firebase functions:config:get`)

## 3단계: 빌드 & 배포
- [ ] 빌드 에러 없는지 확인
- [ ] `firebase deploy --only $ARGUMENTS` 실행 준비

## 4단계: 배포 후
- [ ] Firebase Console에서 배포 상태 확인
- [ ] 주요 기능 수동 테스트

각 단계를 순서대로 실행하고 결과를 보고하세요.
