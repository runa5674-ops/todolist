import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useDopaStore } from '../store/useDopaStore';
import DopaAvatar from '../components/DopaAvatar';
import ProgressBar from '../components/ProgressBar';

export default function DashboardScreen() {
  const { 
    purification, 
    routines, 
    toggleRoutine, 
    resistTemptation, 
    succumbToTemptation 
  } = useDopaStore();

  // 오늘 완료한 루틴 수 계산
  const completedCount = routines.filter(r => r.completed).length;
  const totalCount = routines.length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* 아바타 컴포넌트 */}
      <DopaAvatar purification={purification} />

      {/* 정화도 프로그레스 바 카드 */}
      <View style={styles.card}>
        <ProgressBar purification={purification} />
      </View>

      {/* 유혹 긴급 대응 컨트롤 */}
      <View style={styles.temptationSection}>
        <Text style={styles.sectionTitle}>🚨 유혹 긴급 대응</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.resistButton]} 
            onPress={resistTemptation}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonEmoji}>🛡️</Text>
            <View>
              <Text style={styles.buttonTextPrimary}>유혹 참아냄</Text>
              <Text style={styles.buttonTextSecondary}>정화도 +5</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.succumbButton]} 
            onPress={succumbToTemptation}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonEmoji}>⚠️</Text>
            <View>
              <Text style={styles.buttonTextPrimary}>유혹에 굴복</Text>
              <Text style={styles.buttonTextSecondary}>정화도 -10</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* 오늘 실행할 루틴 리스트 */}
      <View style={styles.routineSection}>
        <View style={styles.routineHeader}>
          <Text style={styles.sectionTitle}>📅 오늘의 정화 루틴</Text>
          {totalCount > 0 && (
            <Text style={styles.routineCountText}>
              ({completedCount}/{totalCount} 완료)
            </Text>
          )}
        </View>

        {routines.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTextEmoji}>💡</Text>
            <Text style={styles.emptyTextTitle}>등록된 정화 루틴이 없습니다</Text>
            <Text style={styles.emptyTextDesc}>
              하단의 '루틴 관리' 탭에서 새로운 정화 루틴을 추가하고 도파를 깨끗하게 키워주세요!
            </Text>
          </View>
        ) : (
          routines.map((routine) => (
            <TouchableOpacity
              key={routine.id}
              style={[
                styles.routineItem,
                routine.completed && styles.routineItemCompleted
              ]}
              onPress={() => toggleRoutine(routine.id)}
              activeOpacity={0.7}
            >
              <View style={styles.routineLeft}>
                {/* 커스텀 체크 서클 */}
                <View style={[
                  styles.checkCircle,
                  routine.completed && styles.checkCircleCompleted
                ]}>
                  {routine.completed && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <Text style={[
                  styles.routineName,
                  routine.completed && styles.routineNameCompleted
                ]}>
                  {routine.name}
                </Text>
              </View>
              
              <View style={[
                styles.weightBadge,
                routine.completed ? styles.weightBadgeCompleted : styles.weightBadgeActive
              ]}>
                <Text style={[
                  styles.weightText,
                  routine.completed ? styles.weightTextCompleted : styles.weightTextActive
                ]}>
                  +{routine.weight}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a', // 깊은 다크 슬레이트
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  temptationSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#e2e8f0',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  resistButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)', // 투명 Emerald
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  succumbButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)', // 투명 Red
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  buttonEmoji: {
    fontSize: 22,
  },
  buttonTextPrimary: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f8fafc',
  },
  buttonTextSecondary: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  routineSection: {
    marginBottom: 20,
  },
  routineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  routineCountText: {
    fontSize: 13,
    color: '#64748b',
    marginLeft: 8,
    fontWeight: '600',
  },
  routineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  routineItemCompleted: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderColor: '#1e293b',
    opacity: 0.7,
  },
  routineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleCompleted: {
    borderColor: '#10b981',
    backgroundColor: '#10b981',
  },
  checkMark: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 14,
  },
  routineName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e8f0',
    flex: 1,
  },
  routineNameCompleted: {
    color: '#64748b',
    textDecorationLine: 'line-through',
  },
  weightBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  weightBadgeActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)', // 투명 Blue
  },
  weightBadgeCompleted: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)', // 연한 Slate
  },
  weightText: {
    fontSize: 12,
    fontWeight: '700',
  },
  weightTextActive: {
    color: '#60a5fa',
  },
  weightTextCompleted: {
    color: '#64748b',
  },
  emptyCard: {
    backgroundColor: '#1e293b',
    borderStyle: 'dashed',
    borderWidth: 1.5,
    borderColor: '#475569',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTextEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTextTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#cbd5e1',
    marginBottom: 6,
  },
  emptyTextDesc: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 12,
  },
});
