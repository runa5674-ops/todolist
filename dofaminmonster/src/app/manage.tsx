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

const WEIGHT_OPTIONS = [
  { value: 5, label: '쉬움', color: '#10b981', desc: '+5 정화' },
  { value: 10, label: '보통', color: '#3b82f6', desc: '+10 정화' },
  { value: 15, label: '어려움', color: '#8b5cf6', desc: '+15 정화' },
];

export default function ManageRoutinesScreen() {
  const { routines, addRoutine, deleteRoutine, resetAllData } = useDopaStore();
  const [name, setName] = useState('');
  const [selectedWeight, setSelectedWeight] = useState(10); // 기본값: 보통(10)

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
    setName('');
    setSelectedWeight(10); // 리셋
    Keyboard.dismiss();
  };

  const handleDelete = (id: string, routineName: string) => {
    const confirmDelete = () => {
      deleteRoutine(id);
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
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      {/* 루틴 입력 섹션 */}
      <View style={styles.formCard}>
        <Text style={styles.formTitle}>✨ 새 정화 루틴 추가</Text>
        
        <TextInput
          style={styles.input}
          placeholder="예: 독서 15분, 스마트폰 안 쓰기 등"
          placeholderTextColor="#64748b"
          value={name}
          onChangeText={setName}
          maxLength={40}
        />

        <Text style={styles.label}>🎯 정화 난이도 (가중치)</Text>
        <View style={styles.weightSelector}>
          {WEIGHT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[
                styles.weightButton,
                selectedWeight === opt.value && { 
                  borderColor: opt.color, 
                  backgroundColor: `${opt.color}15` 
                }
              ]}
              onPress={() => setSelectedWeight(opt.value)}
            >
              <Text style={[
                styles.weightButtonText,
                { color: selectedWeight === opt.value ? opt.color : '#94a3b8' }
              ]}>
                {opt.label}
              </Text>
              <Text style={[
                styles.weightDescText,
                { color: selectedWeight === opt.value ? opt.color : '#64748b' }
              ]}>
                {opt.desc}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity 
          style={styles.addButton} 
          onPress={handleAdd}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>루틴 추가하기</Text>
        </TouchableOpacity>
      </View>

      {/* 등록된 루틴 리스트 */}
      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>📋 현재 등록된 루틴 ({routines.length})</Text>
        
        <FlatList
          data={routines}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const weightOpt = WEIGHT_OPTIONS.find(o => o.value === item.weight) || WEIGHT_OPTIONS[1];
            return (
              <View style={styles.routineListItem}>
                <View style={styles.routineInfo}>
                  <Text style={styles.routineItemName}>{item.name}</Text>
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
              <Text style={styles.emptyListText}>등록된 루틴이 없습니다.</Text>
            </View>
          }
        />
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
    backgroundColor: '#0f172a',
    padding: 16,
  },
  formCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#e2e8f0',
    marginBottom: 14,
  },
  input: {
    backgroundColor: '#0f172a',
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#f8fafc',
    fontSize: 14,
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: '#94a3b8',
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
    borderColor: '#334155',
    backgroundColor: '#0f172a',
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
  addButton: {
    backgroundColor: '#3b82f6',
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
    color: '#cbd5e1',
    marginBottom: 10,
  },
  listContent: {
    paddingBottom: 10,
  },
  routineListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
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
    color: '#e2e8f0',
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
    color: '#64748b',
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
});
