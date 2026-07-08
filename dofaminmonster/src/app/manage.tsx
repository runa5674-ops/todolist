import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  Alert, 
  Keyboard, 
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useDopaStore } from '../store/useDopaStore';
import { themes } from '../styles/theme';
import { triggerHaptic, playSound } from '../utils/feedback';

const WEIGHT_OPTIONS = [
  { value: 5, label: '쉬움', color: '#10b981', desc: '+5 정화' },
  { value: 10, label: '보통', color: '#3b82f6', desc: '+10 정화' },
  { value: 15, label: '어려움', color: '#8b5cf6', desc: '+15 정화' },
];

export default function ManageRoutinesScreen() {
  const store = useDopaStore();
  const { routines, addRoutine, deleteRoutine, resetAllData, theme, importData } = store;
  const routinesList = routines || [];
  const currentTheme = themes[theme] || themes.dark;

  const [name, setName] = useState('');
  const [selectedWeight, setSelectedWeight] = useState(10); // 기본값: 보통(10)
  const [isBackupSectionVisible, setIsBackupSectionVisible] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [importCode, setImportCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isImportFocused, setIsImportFocused] = useState(false);

  const generateBackupCode = () => {
    const backupPayload = {
      purification: store.purification,
      level: store.level,
      xp: store.xp,
      routines: store.routines,
      history: store.history,
      dailyScores: store.dailyScores,
      streak: store.streak,
      maxStreak: store.maxStreak,
      triggerCounts: store.triggerCounts,
      retiredDopas: store.retiredDopas,
      unlockedDopas: store.unlockedDopas,
      badges: store.badges,
      lastResetDate: store.lastResetDate
    };
    const jsonStr = JSON.stringify(backupPayload);
    setBackupCode(jsonStr);
    return jsonStr;
  };

  const handleCopyToClipboard = async () => {
    const code = generateBackupCode();
    triggerHaptic('light');
    
    if (Platform.OS === 'web') {
      try {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.warn('Clipboard write failed:', err);
      }
    } else {
      let ClipboardModule = null;
      try {
        ClipboardModule = require('expo-clipboard');
      } catch (e) {}
      
      if (ClipboardModule && ClipboardModule.setStringAsync) {
        try {
          await ClipboardModule.setStringAsync(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (e) {
          Alert.alert('오류', '클립보드 복사에 실패했습니다. 하단의 텍스트를 직접 복사해 주세요.');
        }
      } else {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const handleImport = () => {
    setErrorMessage('');
    if (!importCode.trim()) {
      setErrorMessage('복원할 백업 코드를 입력해 주세요.');
      return;
    }

    let parsed = null;
    try {
      parsed = JSON.parse(importCode.trim());
    } catch (e) {
      setErrorMessage('올바른 JSON 포맷이 아닙니다. 복사된 코드 형식을 확인해 주세요.');
      playSound('failure');
      triggerHaptic('warning');
      return;
    }

    const requiredKeys = [
      'purification', 'level', 'xp', 'routines', 'history', 
      'dailyScores', 'streak', 'maxStreak', 'triggerCounts', 
      'retiredDopas', 'unlockedDopas', 'badges'
    ];
    const missingKeys = requiredKeys.filter(key => parsed[key] === undefined);
    if (missingKeys.length > 0) {
      setErrorMessage(`필수 데이터 필드가 누락되었습니다: ${missingKeys.join(', ')}`);
      playSound('failure');
      triggerHaptic('warning');
      return;
    }

    const confirmImport = () => {
      const success = importData(importCode.trim());
      if (success) {
        playSound('success');
        triggerHaptic('success');
        setImportCode('');
        setBackupCode('');
        setErrorMessage('');
        if (Platform.OS === 'web') {
          alert('데이터가 성공적으로 복원되었습니다! 🏆');
        } else {
          Alert.alert('복원 완료', '데이터가 성공적으로 복원되었습니다! 🏆');
        }
      } else {
        playSound('failure');
        triggerHaptic('warning');
        setErrorMessage('데이터 구조 검증에 실패했습니다. 코드의 데이터가 손상되었습니다.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('경고: 현재 진행 중인 모든 정화 데이터와 명예의 전당 정보가 백업 데이터로 덮어씌워집니다. 계속하시겠습니까?')) {
        confirmImport();
      }
    } else {
      Alert.alert(
        '⚠️ 데이터 복원 경고',
        '현재 진행 중인 모든 정화 데이터와 명예의 전당 정보가 백업 데이터로 덮어씌워집니다. 계속하시겠습니까?',
        [
          { text: '취소', style: 'cancel' },
          { text: '복원하기', style: 'destructive', onPress: confirmImport }
        ]
      );
    }
  };

  const handleAdd = () => {
    if (!name.trim()) {
      if (Platform.OS === 'web') {
        alert('루틴 이름을 입력해 주세요.');
      } else {
        Alert.alert('오류', '루틴 이름을 입력해 주세요.');
      }
      return;
    }
    
    addRoutine(name.trim(), selectedWeight);
    triggerHaptic('success');
    setName('');
    setSelectedWeight(10); // 리셋
    Keyboard.dismiss();
  };

  const handleDelete = (id: string, routineName: string) => {
    const confirmDelete = () => {
      deleteRoutine(id);
      triggerHaptic('warning');
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`[${routineName}] 루틴을 정말 삭제하시겠습니까?`)) {
        confirmDelete();
      }
    } else {
      Alert.alert(
        '루틴 삭제',
        `[${routineName}] 루틴을 정말 삭제하시겠습니까?`,
        [
          { text: '취소', style: 'cancel' },
          { text: '삭제', style: 'destructive', onPress: confirmDelete }
        ]
      );
    }
  };

  const handleReset = () => {
    const confirmReset = () => {
      resetAllData();
      triggerHaptic('warning');
      if (Platform.OS === 'web') {
        alert('모든 데이터가 기본값으로 초기화되었습니다.');
      } else {
        Alert.alert('초기화 완료', '모든 데이터가 기본값으로 초기화되었습니다.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('모든 루틴 기록과 정화도 상태를 초기화하시겠습니까?')) {
        confirmReset();
      }
    } else {
      Alert.alert(
        '⚠️ 전체 초기화',
        '모든 루틴 기록과 정화도 상태를 초기화하시겠습니까?',
        [
          { text: '취소', style: 'cancel' },
          { text: '초기화', style: 'destructive', onPress: confirmReset }
        ]
      );
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: currentTheme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      {/* 루틴 입력 섹션 */}
      <View style={[styles.formCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, borderWidth: 1.5 }]}>
        <Text style={[styles.formTitle, { color: currentTheme.textPrimary }]}>✨ 새 정화 루틴 추가</Text>
        
        <TextInput
          style={[
            styles.input, 
            { 
              backgroundColor: currentTheme.inputBg, 
              borderColor: isInputFocused ? currentTheme.accent : currentTheme.border,
              color: currentTheme.textPrimary 
            }
          ]}
          placeholder="예: 독서 15분, 스마트폰 안 쓰기 등"
          placeholderTextColor={currentTheme.textMuted}
          value={name}
          onChangeText={setName}
          maxLength={40}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
        />

        <Text style={[styles.label, { color: currentTheme.textSecondary }]}>🎯 정화 난이도 (가중치)</Text>
        <View style={styles.weightSelector}>
          {WEIGHT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.weightButton,
                { 
                  backgroundColor: currentTheme.inputBg, 
                  borderColor: currentTheme.border,
                  borderWidth: 1.5,
                },
                selectedWeight === opt.value && { 
                  borderColor: opt.color, 
                  borderWidth: 2,
                  backgroundColor: `${opt.color}22` 
                }
              ]}
              onPress={() => {
                setSelectedWeight(opt.value);
                triggerHaptic('light');
              }}
            >
              <Text style={[
                styles.weightButtonText,
                { color: selectedWeight === opt.value ? opt.color : currentTheme.textSecondary, fontWeight: '700' }
              ]}>
                {opt.label}
              </Text>
              <Text style={[
                styles.weightDescText,
                { color: selectedWeight === opt.value ? opt.color : currentTheme.textMuted }
              ]}>
                {opt.desc}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={[styles.addButton, { backgroundColor: currentTheme.accent }]} 
          onPress={handleAdd}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>루틴 추가하기</Text>
        </TouchableOpacity>
      </View>

      {/* 등록된 루틴 리스트 */}
      <View style={styles.listSection}>
        <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>📋 현재 등록된 루틴 ({routinesList.length})</Text>
        
        <FlatList
          data={routinesList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const weightOpt = WEIGHT_OPTIONS.find(o => o.value === item.weight) || WEIGHT_OPTIONS[1];
            return (
              <View style={[styles.routineListItem, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                <View style={styles.routineInfo}>
                  <Text style={[styles.routineItemName, { color: currentTheme.textPrimary }]}>{item.name}</Text>
                  <View style={[styles.badge, { backgroundColor: `${weightOpt.color}20` }]}>
                    <Text style={[styles.badgeText, { color: weightOpt.color }]}>
                      {weightOpt.label} (+{item.weight})
                    </Text>
                  </View>
                </View>
                
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item.id, item.name)}
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <Text style={[styles.emptyListText, { color: currentTheme.textSecondary }]}>
                등록된 루틴이 없습니다.
              </Text>
            </View>
          }
        />
      </View>

      {/* 데이터 백업 및 복원 섹션 (접이식) */}
      <View style={[styles.formCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, borderWidth: 1.5, padding: 12 }]}>
        <TouchableOpacity 
          style={[
            styles.collapsibleHeaderCard,
            { 
              backgroundColor: currentTheme.inputBg,
              borderColor: currentTheme.border,
              borderWidth: 1.5,
            }
          ]} 
          onPress={() => {
            setIsBackupSectionVisible(!isBackupSectionVisible);
            triggerHaptic('light');
          }}
          activeOpacity={0.8}
        >
          <Text style={[styles.formTitle, { color: currentTheme.textPrimary, marginBottom: 0 }]}>
            💾 데이터 백업 및 복원 {isBackupSectionVisible ? '▲' : '▼'}
          </Text>
        </TouchableOpacity>

        {isBackupSectionVisible && (
          <View style={{ marginTop: 14, paddingHorizontal: 4 }}>
            <Text style={[styles.collapsibleDesc, { color: currentTheme.textSecondary, marginBottom: 16 }]}>
              현재까지 정화한 모든 도파민 몬스터 기록(스트릭, 명예의 전당, 배지 등)과 설정 데이터를 로컬 기기에 백업하고 복원합니다.
            </Text>

            {/* 백업 내보내기 영역 */}
            <View style={{ marginBottom: 20 }}>
              <Text style={[styles.subLabel, { color: currentTheme.textPrimary }]}>📥 데이터 백업 코드 생성</Text>
              <TouchableOpacity 
                style={[
                  styles.backupBtn, 
                  { 
                    backgroundColor: copied ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                    borderColor: copied ? '#10b981' : currentTheme.accent 
                  }
                ]} 
                onPress={handleCopyToClipboard}
                activeOpacity={0.8}
              >
                <Text style={[styles.backupBtnText, { color: copied ? '#10b981' : currentTheme.accent }]}>
                  {copied ? '✓ 클립보드에 복사 완료!' : '📥 백업 코드 생성 및 복사'}
                </Text>
              </TouchableOpacity>
              
              <TextInput
                style={[
                  styles.input, 
                  { 
                    backgroundColor: currentTheme.inputBg, 
                    borderColor: currentTheme.border,
                    color: currentTheme.textSecondary,
                    fontSize: 10,
                    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
                    height: 80,
                    marginTop: 6,
                    textAlignVertical: 'top',
                    padding: 10,
                    marginBottom: 0
                  }
                ]}
                value={backupCode || '위 버튼을 누르면 백업 코드가 생성됩니다.'}
                editable={false}
                multiline={true}
                selectTextOnFocus={true}
              />
            </View>

            <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />

            {/* 복원 가져오기 영역 */}
            <View style={{ marginTop: 12 }}>
              <Text style={[styles.subLabel, { color: currentTheme.textPrimary, marginBottom: 8 }]}>📤 데이터 복원</Text>
              
              {/* 시각적 경고 배너 */}
              <View style={[styles.warningBanner, { backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)', borderColor: 'rgba(239, 68, 68, 0.3)' }]}>
                <Text style={styles.warningText}>
                  ⚠️ 주의: 데이터 복원 시 현재 기기에 기록된 모든 정화율, 레벨, 루틴, 명예의 전당, 배지 수집 내역이 덮어씌워지며 복구할 수 없습니다.
                </Text>
              </View>

              <TextInput
                style={[
                  styles.input, 
                  { 
                    backgroundColor: currentTheme.inputBg, 
                    borderColor: isImportFocused ? currentTheme.accent : currentTheme.border,
                    color: currentTheme.textPrimary,
                    fontSize: 10,
                    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
                    height: 80,
                    textAlignVertical: 'top',
                    padding: 10,
                    marginBottom: 8
                  }
                ]}
                placeholder="여기에 복사한 백업 코드를 붙여넣으세요."
                placeholderTextColor={currentTheme.textMuted}
                value={importCode}
                onChangeText={(text) => {
                  setImportCode(text);
                  if (errorMessage) setErrorMessage('');
                }}
                multiline={true}
                onFocus={() => setIsImportFocused(true)}
                onBlur={() => setIsImportFocused(false)}
              />

              {/* 에러 디버그 메시지 */}
              {!!errorMessage && (
                <Text style={styles.errorText}>❌ {errorMessage}</Text>
              )}

              <TouchableOpacity 
                style={[styles.addButton, { backgroundColor: '#ef4444', marginTop: 8 }]} 
                onPress={handleImport}
                activeOpacity={0.8}
              >
                <Text style={styles.addButtonText}>📤 데이터 복원 실행하기</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {/* 초기화 버튼 영역 */}
      <TouchableOpacity 
        style={styles.resetButton} 
        onPress={handleReset}
        activeOpacity={0.8}
      >
        <Text style={styles.resetButtonText}>⚠️ 전체 초기화</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  formCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 14,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  weightSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 18,
  },
  weightButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  weightButtonText: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  weightDescText: {
    fontSize: 10,
    fontWeight: '500',
  },
  collapsibleHeaderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  addButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  listSection: {
    flex: 1,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  listContent: {
    paddingBottom: 10,
  },
  routineListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
  },
  routineInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  routineItemName: {
    fontSize: 14,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  deleteButton: {
    padding: 6,
  },
  deleteButtonText: {
    fontSize: 18,
  },
  emptyList: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyListText: {
    fontSize: 13,
  },
  resetButton: {
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    marginBottom: Platform.OS === 'ios' ? 10 : 0,
  },
  resetButtonText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '700',
  },
  collapsibleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  collapsibleDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  backupBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    marginBottom: 8,
  },
  backupBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  warningBanner: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  warningText: {
    color: '#ef4444',
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 8,
    marginLeft: 4,
  },
});
