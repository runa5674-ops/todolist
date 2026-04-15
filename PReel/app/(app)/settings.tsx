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
} from 'react-native';
import { useRouter } from 'expo-router';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { db } from '@/config/firebase';
import Button from '@/components/Button';
import Input from '@/components/Input';
import useAuth from '@/hooks/useAuth';
import { JOB_CATEGORIES, JobCategory } from '@/hooks/useProfileSetup';
import { Colors } from '@/constants/colors';
import { Spacing, Radius, SCREEN_PADDING } from '@/constants/spacing';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logOut } = useAuth();

  // 프로필 데이터 상태
  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [jobCategory, setJobCategory] = useState<JobCategory | ''>('');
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
      });
      Alert.alert('저장 완료', '프로필이 수정되었습니다.');
    } catch {
      Alert.alert('저장 실패', '프로필 수정 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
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

          {/* 직군 선택 (칩 버튼) */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>직군</Text>
            <View style={styles.chipContainer}>
              {JOB_CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.chip,
                    jobCategory === category && styles.chipSelected,
                  ]}
                  onPress={() => setJobCategory(category)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      jobCategory === category && styles.chipTextSelected,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* 나만의 링크 (읽기 전용) */}
          <Input
            label="나만의 링크"
            placeholder=""
            value={linkId}
            onChangeText={() => {}}
            editable={false}
          />
          {/* linkId 변경 불가 안내 */}
          <Text style={styles.linkIdNotice}>
            링크 ID는 변경할 수 없습니다
          </Text>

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
    fontSize: 18,
    fontWeight: '700',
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
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: Colors.textWhite,
    fontWeight: '600',
  },

  // linkId 안내 텍스트
  linkIdNotice: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: -Spacing.md,
    marginBottom: Spacing.xl,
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
    marginBottom: Spacing.xxl,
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
