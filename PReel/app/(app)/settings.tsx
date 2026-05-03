import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '@/config/firebase';
import Button from '@/components/Button';
import Input from '@/components/Input';
import JobCategoryPicker from '@/components/JobCategoryPicker';
import useAuth from '@/hooks/useAuth';
import { JobCategory } from '@/hooks/useProfileSetup';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logOut } = useAuth();

  // 프로필 데이터 상태
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [jobCategory, setJobCategory] = useState<JobCategory | ''>('');
  const [jobCategorySub, setJobCategorySub] = useState<JobCategory | ''>('');
  const [linkId, setLinkId] = useState('');

  // UI 상태
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Firestore에서 프로필 데이터 조회
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      try {
        const docSnap = await getDoc(doc(db, 'users', user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setName(data.name || '');
          setHeadline(data.headline || '');
          setJobCategory(data.jobCategory || '');
          // 기존 유저는 jobCategorySub가 없을 수 있으므로 안전하게 처리
          setJobCategorySub(data.jobCategorySub || '');
          setLinkId(data.linkId || '');
        }
      } catch {
        Alert.alert('오류', '프로필 정보를 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  // 유효성 검사
  const isFormValid = name.trim().length > 0 && jobCategory !== '';

  // 프로필 수정 저장
  const handleSave = async () => {
    if (!user || !isFormValid) return;

    setSaving(true);
    try {
      // linkId는 제외하고 수정 가능한 필드만 업데이트
      await updateDoc(doc(db, 'users', user.uid), {
        name: name.trim(),
        headline: headline.trim(),
        jobCategory,
        // 보조 직군 없으면 빈 문자열로 저장 (Firestore는 undefined 허용 안 함)
        jobCategorySub: jobCategorySub || '',
      });
      Alert.alert('저장 완료', '프로필이 수정되었습니다.');
    } catch {
      Alert.alert('저장 실패', '프로필 수정 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // 법적 문서 외부 링크 열기 (개인정보처리방침, 이용약관)
  // 왜 외부 URL로 여는지: Google Play 심사 요건상 공개 URL 필요 +
  // 정적 HTML이라 별도 SPA 라우트 만들 필요 없음
  const openLegalLink = async (type: 'privacy' | 'terms') => {
    const url = `https://preel-643d5.web.app/legal/${type}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('오류', '링크를 열 수 없습니다.');
    }
  };

  // 로그아웃 확인 다이얼로그
  // 웹에서는 Alert.alert 버튼 콜백이 동작하지 않아 window.confirm 사용
  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('정말 로그아웃 하시겠습니까?')) {
        logOut();
      }
      return;
    }

    Alert.alert(
      '로그아웃',
      '정말 로그아웃 하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '로그아웃',
          style: 'destructive',
          onPress: logOut,
        },
      ],
    );
  };

  // 로딩 중 표시
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>프로필 불러오는 중...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* 헤더: 뒤로가기 + 타이틀 */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>설정</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* 이름 입력 */}
          <Input
            label="이름"
            placeholder="홍길동"
            value={name}
            onChangeText={setName}
            maxLength={20}
          />

          {/* 한줄소개 입력 */}
          <Input
            label="한줄소개"
            placeholder="UX에 진심인 디자이너"
            value={headline}
            onChangeText={setHeadline}
            maxLength={50}
            helperText={`${headline.length}/50`}
          />

          {/* 직군 선택 (최대 2개) */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>직군 (최대 2개)</Text>
            <JobCategoryPicker
              primary={jobCategory}
              secondary={jobCategorySub}
              onPrimaryChange={setJobCategory}
              onSecondaryChange={setJobCategorySub}
            />
          </View>

          {/* 링크 주소 (읽기 전용) */}
          <Input
            label="링크 주소"
            placeholder=""
            value={linkId}
            onChangeText={() => {}}
            editable={false}
            helperText="링크 주소는 변경할 수 없습니다"
          />

          {/* 저장 버튼 */}
          <View style={styles.saveButtonWrapper}>
            <Button
              title="프로필 저장"
              onPress={handleSave}
              loading={saving}
              disabled={!isFormValid}
              fullWidth
            />
          </View>

          {/* 구분선 */}
          <View style={styles.divider} />

          {/* 법적 문서 링크 (외부 브라우저로 열림) */}
          <View style={styles.linkSection}>
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => openLegalLink('privacy')}
              activeOpacity={0.7}
            >
              <Text style={styles.linkText}>개인정보처리방침</Text>
              <Ionicons
                name="open-outline"
                size={16}
                color={Colors.textTertiary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => openLegalLink('terms')}
              activeOpacity={0.7}
            >
              <Text style={styles.linkText}>이용약관</Text>
              <Ionicons
                name="open-outline"
                size={16}
                color={Colors.textTertiary}
              />
            </TouchableOpacity>
          </View>

          {/* 로그아웃 버튼 */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Ionicons name="log-out-outline" size={20} color={Colors.error} />
            <Text style={styles.logoutText}>로그아웃</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },

  // 로딩 상태
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textTertiary,
  },

  // 헤더
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    flex: 1,
    ...Typography.heading,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  // 헤더 좌우 균형용 빈 공간
  headerSpacer: {
    width: 32,
  },

  // 스크롤 콘텐츠
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxxxl,
  },

  // 직군 선택 영역
  fieldContainer: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.label,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  // 저장 버튼
  saveButtonWrapper: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xxl,
  },

  // 구분선
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.lg,
  },

  // 법적 문서 링크 섹션
  linkSection: {
    marginBottom: Spacing.xl,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  linkText: {
    fontSize: 15,
    color: Colors.textPrimary,
  },

  // 로그아웃 버튼
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.error,
  },
});
