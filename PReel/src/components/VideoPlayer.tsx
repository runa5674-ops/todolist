import { Platform, ViewStyle, StyleProp } from 'react-native';
import { Video, ResizeMode } from 'expo-av';

type VideoPlayerProps = {
  uri: string;
  autoPlay?: boolean;
  style?: StyleProp<ViewStyle>;
};

// 플랫폼별 영상 재생 컴포넌트
// 왜 분기하는지: expo-av의 Video 컴포넌트가 웹에서 resizeMode/크기를 제대로 처리하지 않는 이슈가 있음
// → 웹은 native HTML5 <video> 태그가 훨씬 안정적 (object-fit: contain 제대로 동작)
export default function VideoPlayer({ uri, autoPlay = false, style }: VideoPlayerProps) {
  if (Platform.OS === 'web') {
    // 웹: native HTML5 video 사용
    return (
      // @ts-ignore — React Native Web에서 native HTML 태그 사용
      <video
        src={uri}
        controls
        autoPlay={autoPlay}
        playsInline
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          backgroundColor: '#000',
          borderRadius: 12,
        }}
      />
    );
  }

  // 앱: expo-av Video 사용
  return (
    <Video
      source={{ uri }}
      style={[{ width: '100%', height: '100%', backgroundColor: '#000' }, style]}
      resizeMode={ResizeMode.Contain}
      useNativeControls
      shouldPlay={autoPlay}
    />
  );
}
