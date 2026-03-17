---
name: component
description: React Native 컴포넌트를 프로젝트 컨벤션에 맞게 생성합니다.
argument-hint: "<ComponentName> [screen|ui|layout]"
---

# React Native 컴포넌트 생성

컴포넌트: $ARGUMENTS

## 규칙
1. 함수형 컴포넌트 + TypeScript 사용
2. StyleSheet.create로 스타일 분리
3. Props 타입을 interface로 정의
4. 컴포넌트 유형에 따라 적절한 디렉토리에 생성:
   - `screen` → `src/screens/`
   - `ui` → `src/components/ui/`
   - `layout` → `src/components/layout/`
   - 미지정 → `src/components/`

## 컴포넌트 구조
```tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';

interface ComponentNameProps {
  // props
}

export const ComponentName: React.FC<ComponentNameProps> = ({ }) => {
  return (
    <View style={styles.container}>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {},
});
```

## 추가 생성
- 모바일 터치 영역 최소 44px 보장
- 접근성 속성(accessibilityLabel 등) 포함
- 필요 시 로딩/에러 상태 처리 포함
