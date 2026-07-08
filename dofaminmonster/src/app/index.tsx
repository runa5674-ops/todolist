import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Platform, Modal, Alert, Share, TextInput, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDopaStore } from '../store/useDopaStore';
import DopaAvatar from '../components/DopaAvatar';
import ProgressBar from '../components/ProgressBar';
import { themes } from '../styles/theme';
import { playSound, triggerHaptic } from '../utils/feedback';
import { getAvatarInfo } from '../constants/avatars';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const store = useDopaStore();
  
  const purification = store.purification;
  const level = store.level;
  const xp = store.xp;
  const theme = store.theme;
  const streak = store.streak;
  const maxStreak = store.maxStreak;
  const recentlyUnlockedBadgeId = store.recentlyUnlockedBadgeId;
  const toggleRoutine = store.toggleRoutine;
  const resistTemptation = store.resistTemptation;
  const succumbToTemptation = store.succumbToTemptation;
  const toggleTheme = store.toggleTheme;
  const retireCurrentDopa = store.retireCurrentDopa;
  const clearUnlockedBadgePopup = store.clearUnlockedBadgePopup;

  const routines = store.routines || [];
  const history = store.history || [];
  const badges = store.badges || [];

  const currentTheme = themes[theme] || themes.dark;
  
  // 유혹 굴복 관련 상태
  const [isSuccumbModalVisible, setIsSuccumbModalVisible] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [succumbMemo, setSuccumbMemo] = useState('');

  // 루틴 미세 수행율 관련 상태
  const [isRoutineModalVisible, setIsRoutineModalVisible] = useState(false);
  const [selectedRoutine, setSelectedRoutine] = useState<any>(null);
  const [actualGainedInput, setActualGainedInput] = useState(1);

  // 오늘 완료한 루틴 수 계산
  const completedCount = routines.filter(r => r.completed).length;
  const totalCount = routines.length;

  // 배지 해금 감지 피드백
  useEffect(() => {
    if (recentlyUnlockedBadgeId) {
      playSound('levelUp');
      triggerHaptic('success');
    }
  }, [recentlyUnlockedBadgeId]);

  const handleToggleRoutine = (id: string) => {
    const routine = routines.find(r => r.id === id);
    if (!routine) return;

    if (routine.completed) {
      // 이미 완료된 루틴은 즉시 취소 처리
      const leveledUp = toggleRoutine(id);
      if (leveledUp) {
        playSound('levelUp');
        triggerHaptic('success');
      } else {
        triggerHaptic('light');
      }
    } else {
      // 미완료 루틴은 비율 선택 모달 오픈
      setSelectedRoutine(routine);
      setActualGainedInput(routine.weight); // 기본값: 100% 완료
      setIsRoutineModalVisible(true);
      triggerHaptic('light');
    }
  };

  const handleConfirmRoutineGained = () => {
    if (!selectedRoutine) return;
    
    const leveledUp = toggleRoutine(selectedRoutine.id, actualGainedInput);
    setIsRoutineModalVisible(false);
    setSelectedRoutine(null);

    if (leveledUp) {
      playSound('levelUp');
      triggerHaptic('success');
    } else {
      playSound('success');
      triggerHaptic('medium');
    }
  };

  const handleResist = () => {
    const leveledUp = resistTemptation();
    if (leveledUp) {
      playSound('levelUp');
      triggerHaptic('success');
    } else {
      playSound('success');
      triggerHaptic('medium');
    }
  };

  const handleSuccumbPress = () => {
    triggerHaptic('light');
    setSelectedReason(null);
    setSuccumbMemo('');
    setIsSuccumbModalVisible(true);
  };

  const handleConfirmSuccumb = () => {
    if (!selectedReason) {
      if (Platform.OS === 'web') {
        alert('유혹 원인을 선택해 주세요.');
      } else {
        Alert.alert('알림', '유혹 원인을 선택해 주세요.');
      }
      return;
    }
    
    setIsSuccumbModalVisible(false);
    succumbToTemptation(selectedReason, succumbMemo.trim() || undefined);
    setSelectedReason(null);
    setSuccumbMemo('');
    playSound('failure');
    triggerHaptic('warning');
  };

  const handleShare = async () => {
    try {
      const avatarState = getAvatarInfo(level, purification);
      const message = `👾 DOPAMIN MONSTER에서 나만의 도파를 키우고 있습니다!\n\n✨ 현재 상태: ${avatarState.name}\n🔥 연속 정화: ${streak}일째\n📊 레벨: LV. ${level}\n💧 정화도: ${purification}%\n\n우리 함께 도파민 디톡스하고 맑은 이성을 되찾아요! 💪`;
      await Share.share({
        message,
      });
      triggerHaptic('light');
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleGraduate = () => {
    triggerHaptic('warning');
    const avatarState = getAvatarInfo(level, purification);
    
    const confirmMessage = `정말로 [${avatarState.name}] 캐릭터를 명예의 전당에 등록하고 졸업시키겠습니까?\n\n졸업 시 캐릭터는 레벨 1, XP 0, 정화도 50으로 초기화되지만, 졸업 이력은 명예의 전당 탭에 영구 보존됩니다.`;
    
    if (Platform.OS === 'web') {
      const confirm = window.confirm(confirmMessage);
      if (confirm) {
        retireCurrentDopa(avatarState.name, avatarState.emoji);
        playSound('levelUp');
        triggerHaptic('success');
        alert('축하합니다! 성공적으로 졸업하여 명예의 전당에 등록되었습니다. 🏆');
      }
    } else {
      Alert.alert(
        '🏆 명예의 전당 등록 (졸업)',
        confirmMessage,
        [
          { text: '취소', style: 'cancel' },
          {
            text: '졸업하기',
            style: 'destructive',
            onPress: () => {
              retireCurrentDopa(avatarState.name, avatarState.emoji);
              playSound('levelUp');
              triggerHaptic('success');
            },
          },
        ]
      );
    }
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: currentTheme.background }]} 
      contentContainerStyle={[
        styles.contentContainer, 
        { 
          paddingTop: Math.max(12, insets.top),
          paddingBottom: Math.max(40, insets.bottom + 24)
        }
      ]}
    >
      {/* 상단 헤더 영역 */}
      <View style={styles.headerRow}>
        <Text style={[styles.logoText, { color: currentTheme.textPrimary }]}>
          👾 DOPAMIN MONSTER
        </Text>
        <TouchableOpacity 
          onPress={() => {
            toggleTheme();
            triggerHaptic('light');
          }} 
          style={[
            styles.themeToggleBtn, 
            { 
              backgroundColor: currentTheme.card, 
              borderColor: currentTheme.border 
            }
          ]}
          activeOpacity={0.7}
        >
          <Text style={styles.themeToggleEmoji}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 아바타 컴포넌트 */}
      <DopaAvatar purification={purification} />

      {/* 정화도 및 경험치 상태 통합 카드 */}
      <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, borderWidth: 1.5 }]}>
        <View style={styles.levelHeader}>
          <View>
            <Text style={[styles.levelTitle, { color: currentTheme.textPrimary }]}>
              📊 성장 및 정화 상태
            </Text>
            <View style={styles.streakContainer}>
              <Text style={styles.streakText}>
                🔥 연속 정화 {streak}일째
              </Text>
              <Text style={[styles.streakMaxText, { color: currentTheme.textSecondary }]}>
                (최고: {maxStreak}일)
              </Text>
            </View>
          </View>
          <View style={[styles.levelBadge, { backgroundColor: currentTheme.accent, borderColor: currentTheme.accent }]}>
            <Text style={[styles.levelBadgeText, { color: '#ffffff' }]}>
              LV. {level}
            </Text>
          </View>
        </View>
        
        {/* 경험치 바 */}
        <ProgressBar 
          type="xp" 
          value={xp} 
          maxValue={level * 100} 
        />
        
        <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
        
        {/* 정화도 바 */}
        <ProgressBar purification={purification} />

        {/* 공유 & 졸업 버튼 영역 */}
        <View style={styles.cardActionRow}>
          <TouchableOpacity 
            style={[styles.cardActionBtn, { borderColor: currentTheme.accent, backgroundColor: `${currentTheme.accent}08` }]}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Text style={[styles.cardActionBtnText, { color: currentTheme.accent }]}>
              자랑하기 📤
            </Text>
          </TouchableOpacity>
          
          {level >= 5 && (
            <TouchableOpacity 
              style={[styles.cardActionBtn, styles.graduateBtn]}
              onPress={handleGraduate}
              activeOpacity={0.7}
            >
              <Text style={styles.graduateBtnText}>
                명예의 전당 등록 🏆
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 유혹 긴급 대응 컨트롤 */}
      <View style={styles.temptationSection}>
        <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>🚨 유혹 긴급 대응</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[
              styles.actionButton, 
              styles.resistButton,
              Platform.select({
                web: {
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.15)'
                } as any
              })
            ]} 
            onPress={handleResist}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonEmoji}>🛡️</Text>
            <View>
              <Text style={[styles.buttonTextPrimary, { color: theme === 'dark' ? '#10b981' : '#059669' }]}>유혹 참아냄</Text>
              <Text style={[styles.buttonTextSecondary, { color: theme === 'dark' ? '#bae6fd' : '#475569' }]}>정화도 +5 / XP +30</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.actionButton, 
              styles.succumbButton,
              Platform.select({
                web: {
                  boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)'
                } as any
              })
            ]} 
            onPress={handleSuccumbPress}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonEmoji}>⚠️</Text>
            <View>
              <Text style={[styles.buttonTextPrimary, { color: theme === 'dark' ? '#ef4444' : '#b91c1c' }]}>유혹에 굴복</Text>
              <Text style={[styles.buttonTextSecondary, { color: theme === 'dark' ? '#fecdd3' : '#475569' }]}>정화도 -10 / XP -50</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* 오늘 실행할 루틴 리스트 */}
      <View style={styles.routineSection}>
        <View style={styles.routineHeader}>
          <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>📅 오늘의 정화 루틴</Text>
          {totalCount > 0 && (
            <Text style={[styles.routineCountText, { color: currentTheme.textSecondary }]}>
              ({completedCount}/{totalCount} 완료)
            </Text>
          )}
        </View>

        {routines.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={styles.emptyTextEmoji}>💡</Text>
            <Text style={[styles.emptyTextTitle, { color: currentTheme.textPrimary }]}>등록된 정화 루틴이 없습니다</Text>
            <Text style={[styles.emptyTextDesc, { color: currentTheme.textSecondary }]}>
              하단의 '루틴 관리' 탭에서 새로운 정화 루틴을 추가하고 도파를 깨끗하게 키워주세요!
            </Text>
          </View>
        ) : (
          routines.map((routine) => {
            const itemBgColor = routine.completed 
              ? (theme === 'dark' ? 'rgba(30, 41, 59, 0.3)' : 'rgba(241, 245, 249, 0.8)')
              : currentTheme.card;
            
            const itemBorderColor = routine.completed 
              ? (theme === 'dark' ? 'rgba(71, 85, 105, 0.3)' : 'rgba(203, 213, 225, 0.5)')
              : currentTheme.border;

            return (
              <TouchableOpacity
                key={routine.id}
                style={[
                  styles.routineItem,
                  { 
                    backgroundColor: itemBgColor, 
                    borderColor: itemBorderColor,
                    borderWidth: 1.5,
                  },
                  routine.completed && styles.routineItemCompleted
                ]}
                onPress={() => handleToggleRoutine(routine.id)}
                activeOpacity={0.7}
              >
                <View style={styles.routineLeft}>
                  {/* 커스텀 체크 서클 */}
                  <View style={[
                    styles.checkCircle,
                    { borderColor: routine.completed ? '#10b981' : currentTheme.textMuted },
                    routine.completed && styles.checkCircleCompleted
                  ]}>
                    {routine.completed && <Text style={styles.checkMark}>✓</Text>}
                  </View>
                  <Text style={[
                    styles.routineName,
                    { color: routine.completed ? currentTheme.textMuted : currentTheme.textPrimary }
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
            );
          })
        )}
      </View>

      {/* 최근 활동 기록 */}
      <View style={styles.historySection}>
        <Text style={[styles.sectionTitle, { color: currentTheme.textPrimary }]}>📜 최근 활동 기록</Text>
        {history.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.emptyTextTitle, { color: currentTheme.textPrimary }]}>기록된 활동이 없습니다</Text>
            <Text style={[styles.emptyTextDesc, { color: currentTheme.textSecondary }]}>
              루틴을 완료하거나 유혹에 대응하여 도파민 디톡스 활동을 시작해 보세요!
            </Text>
          </View>
        ) : (
          <View style={styles.timelineContainer}>
            {history.slice(0, 5).map((entry, idx) => {
              const isPositive = entry.change >= 0;
              const nodeColor = entry.type === 'routine_complete' || entry.type === 'resist' 
                ? '#10b981' 
                : entry.type === 'succumb' 
                ? '#ef4444' 
                : currentTheme.textSecondary;
              
              const isLast = idx === history.slice(0, 5).length - 1;

              return (
                <View key={entry.id} style={styles.timelineRow}>
                  {/* 타임라인 왼쪽 컬럼 (연결선 & 상태 노드) */}
                  <View style={styles.timelineLeftColumn}>
                    {!isLast && (
                      <View style={[styles.timelineLine, { backgroundColor: currentTheme.border }]} />
                    )}
                    <View style={[styles.timelineNode, { borderColor: nodeColor, backgroundColor: currentTheme.background }]}>
                      <View style={[styles.timelineNodeInner, { backgroundColor: nodeColor }]} />
                    </View>
                  </View>

                  {/* 타임라인 오른쪽 카드 */}
                  <View style={[styles.timelineContentCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, borderWidth: 1.5 }]}>
                    <View style={styles.timelineContentHeader}>
                      <View style={styles.timelineBadgeAndTitle}>
                        <Text style={[styles.timelineTimeText, { color: currentTheme.textMuted }]}>
                          {new Date(entry.timestamp).toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' })} {new Date(entry.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                      <Text style={[styles.timelineChangeText, { color: isPositive ? '#10b981' : '#ef4444' }]}>
                        {entry.change > 0 ? `+${entry.change}` : entry.change === 0 ? '' : entry.change}
                      </Text>
                    </View>
                    <Text style={[styles.timelineDescText, { color: currentTheme.textPrimary }]}>
                      {entry.description}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* 루틴 미세 수행율 입력 모달 */}
      <Modal
        visible={isRoutineModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsRoutineModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          {selectedRoutine && (
            <View style={[styles.modalCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.textPrimary }]}>
                ✨ 루틴 수행 정도 조절
              </Text>
              <Text style={[styles.modalSubTitle, { color: currentTheme.textSecondary }]}>
                [{selectedRoutine.name}] 루틴의 오늘 달성 수준을 입력해 주세요. (가중치: +{selectedRoutine.weight})
              </Text>

              {/* 수행 비율 프리셋 선택 칩 */}
              <View style={styles.presetChipRow}>
                {[0.25, 0.5, 0.75, 1.0].map((rate) => {
                  const gainedValue = Math.round(selectedRoutine.weight * rate);
                  const isSelected = actualGainedInput === gainedValue;
                  return (
                    <TouchableOpacity
                      key={rate}
                      style={[
                        styles.presetChip,
                        { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
                        isSelected && { borderColor: currentTheme.accent, backgroundColor: `${currentTheme.accent}15` }
                      ]}
                      onPress={() => {
                        setActualGainedInput(gainedValue);
                        triggerHaptic('light');
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.presetChipText, { color: isSelected ? currentTheme.accent : currentTheme.textSecondary }]}>
                        {rate * 100}% (+{gainedValue})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* 미세 조정 카운터 */}
              <View style={styles.counterRow}>
                <TouchableOpacity
                  style={[styles.counterBtn, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}
                  onPress={() => {
                    setActualGainedInput(prev => Math.max(1, prev - 1));
                    triggerHaptic('light');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.counterBtnText, { color: currentTheme.textPrimary }]}>-</Text>
                </TouchableOpacity>

                <View style={styles.counterValueContainer}>
                  <Text style={[styles.counterValueText, { color: currentTheme.accent }]}>
                    +{actualGainedInput}
                  </Text>
                  <Text style={[styles.counterSubText, { color: currentTheme.textMuted }]}>
                    정화도 획득
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.counterBtn, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}
                  onPress={() => {
                    setActualGainedInput(prev => Math.min(selectedRoutine.weight, prev + 1));
                    triggerHaptic('light');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.counterBtnText, { color: currentTheme.textPrimary }]}>+</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.routineModalActionRow}>
                <TouchableOpacity 
                  style={[styles.modalActionBtn, styles.modalCancelBtnSmall, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}
                  onPress={() => {
                    setIsRoutineModalVisible(false);
                    setSelectedRoutine(null);
                    triggerHaptic('light');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.modalCancelText, { color: currentTheme.textSecondary }]}>취소</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.modalActionBtn, styles.modalConfirmBtnSmall, { backgroundColor: currentTheme.accent }]}
                  onPress={handleConfirmRoutineGained}
                  activeOpacity={0.7}
                >
                  <Text style={styles.modalConfirmText}>완료 기록하기</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* 유혹 사유 및 구체적 메모 입력 모달 */}
      <Modal
        visible={isSuccumbModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsSuccumbModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.modalTitle, { color: currentTheme.textPrimary }]}>
              🚨 유혹에 흔들린 원인이 무엇인가요?
            </Text>
            <Text style={[styles.modalSubTitle, { color: currentTheme.textSecondary }]}>
              원인을 선택하고 극복을 위한 한 줄 회고 메모를 남겨보세요.
            </Text>

            {/* 원인 리스트 */}
            <View style={styles.reasonsList}>
              {[
                { key: 'boredom', label: '지루함 (할 일 없음)', emoji: '🥱' },
                { key: 'stress', label: '스트레스 및 피로', emoji: '⚡' },
                { key: 'loneliness', label: '외로움 및 공허함', emoji: '🍂' },
                { key: 'habit', label: '습관적 무의식 사용', emoji: '🔄' },
                { key: 'peer_pressure', label: '주변 환경 / 동료 압박', emoji: '👥' }
              ].map((reason) => {
                const isSelected = selectedReason === reason.key;
                return (
                  <TouchableOpacity 
                    key={reason.key}
                    style={[
                      styles.reasonItemBtn, 
                      { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
                      isSelected && { borderColor: '#ef4444', backgroundColor: 'rgba(239, 68, 68, 0.08)' }
                    ]}
                    onPress={() => {
                      setSelectedReason(reason.key);
                      triggerHaptic('light');
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.reasonEmoji}>{reason.emoji}</Text>
                    <Text style={[
                      styles.reasonText, 
                      { color: currentTheme.textPrimary },
                      isSelected && { color: '#ef4444' }
                    ]}>
                      {reason.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 상세 행동 메모 입력란 */}
            <Text style={[styles.memoLabel, { color: currentTheme.textSecondary }]}>✍️ 구체적인 행동 메모 (선택)</Text>
            <TextInput
              style={[
                styles.memoInput,
                { backgroundColor: currentTheme.background, borderColor: currentTheme.border, color: currentTheme.textPrimary }
              ]}
              placeholder="예: 유튜브 쇼츠 30분 시청, 롤 2게임"
              placeholderTextColor={currentTheme.textMuted}
              value={succumbMemo}
              onChangeText={setSuccumbMemo}
              maxLength={40}
            />

            <View style={styles.routineModalActionRow}>
              <TouchableOpacity 
                style={[styles.modalActionBtn, styles.modalCancelBtnSmall, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}
                onPress={() => {
                  setIsSuccumbModalVisible(false);
                  triggerHaptic('light');
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.modalCancelText, { color: currentTheme.textSecondary }]}>취소</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalActionBtn, styles.modalConfirmBtnSmall, { backgroundColor: '#ef4444' }]}
                onPress={handleConfirmSuccumb}
                activeOpacity={0.7}
              >
                <Text style={styles.modalConfirmText}>기록하기</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 신규 업적 배지 해금 축하 모달 */}
      <Modal
        visible={recentlyUnlockedBadgeId !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => clearUnlockedBadgePopup()}
      >
        <View style={styles.modalOverlay}>
          {recentlyUnlockedBadgeId && (() => {
            const badge = badges.find(b => b.id === recentlyUnlockedBadgeId);
            if (!badge) return null;
            return (
              <View style={[styles.modalCard, styles.badgeCelebrateCard, { backgroundColor: currentTheme.card, borderColor: '#eab308' }]}>
                <Text style={styles.badgeCelebrateSub}>NEW ACHIEVEMENT UNLOCKED!</Text>
                <Text style={[styles.badgeCelebrateTitle, { color: currentTheme.textPrimary }]}>
                  🎉 새로운 업적 해금! 🎉
                </Text>

                <View style={styles.badgeIconWrapper}>
                  <View style={styles.badgeIconOuterRing} />
                  <View style={styles.badgeIconCircle}>
                    <Text style={styles.badgeIconEmoji}>{badge.emoji}</Text>
                  </View>
                </View>

                <Text style={[styles.badgeNameText, { color: '#eab308' }]}>{badge.name}</Text>
                <Text style={[styles.badgeDescText, { color: currentTheme.textPrimary }]}>{badge.description}</Text>
                
                <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
                
                <Text style={[styles.badgeConditionLabel, { color: currentTheme.textSecondary }]}>해금 조건</Text>
                <Text style={[styles.badgeConditionValue, { color: '#10b981' }]}>✓ {badge.conditionDesc}</Text>

                <TouchableOpacity 
                  style={styles.badgeCelebrateConfirmBtn}
                  onPress={() => {
                    clearUnlockedBadgePopup();
                    triggerHaptic('light');
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.badgeCelebrateConfirmText}>영광의 확인 👍</Text>
                </TouchableOpacity>
              </View>
            );
          })()}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    marginTop: 4,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  themeToggleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  themeToggleEmoji: {
    fontSize: 14,
  },
  card: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  levelTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  levelBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  levelBadgeText: {
    fontSize: 10,
    fontWeight: '900',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 6,
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  temptationSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width < 380 ? 6 : 10,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: width < 380 ? 4 : 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  resistButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.06)', // 투명 Emerald
    borderColor: 'rgba(16, 185, 129, 0.4)',
  },
  succumbButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.06)', // 투명 Red
    borderColor: 'rgba(239, 68, 68, 0.4)',
  },
  buttonEmoji: {
    fontSize: width < 380 ? 16 : 20,
  },
  buttonTextPrimary: {
    fontSize: width < 380 ? 11 : 13,
    fontWeight: '700',
  },
  buttonTextSecondary: {
    fontSize: width < 380 ? 8.5 : 10,
    marginTop: 2,
  },
  routineSection: {
    marginBottom: 14,
  },
  routineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  routineCountText: {
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '600',
  },
  routineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
  },
  routineItemCompleted: {
    opacity: 0.6,
  },
  routineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleCompleted: {
    borderColor: '#10b981',
    backgroundColor: '#10b981',
  },
  checkMark: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    lineHeight: 13,
  },
  routineName: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  routineNameCompleted: {
    textDecorationLine: 'line-through',
  },
  weightBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  weightBadgeActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)', // 투명 Blue
  },
  weightBadgeCompleted: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)', // 연한 Slate
  },
  weightText: {
    fontSize: 11,
    fontWeight: '700',
  },
  weightTextActive: {
    color: '#60a5fa',
  },
  weightTextCompleted: {
    color: '#64748b',
  },
  emptyCard: {
    borderStyle: 'dashed',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTextEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  emptyTextTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptyTextDesc: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 10,
  },
  
  // 모달 레이아웃 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '95%',
    maxWidth: 340,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: width < 380 ? 12 : 16,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubTitle: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 15,
  },
  reasonsList: {
    gap: 6,
    marginBottom: 16,
  },
  reasonItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
  },
  reasonEmoji: {
    fontSize: 16,
  },
  reasonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  modalCancelBtn: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  modalCancelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#f97316',
  },
  streakMaxText: {
    fontSize: 10,
    fontWeight: '600',
  },
  cardActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 10,
  },
  cardActionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardActionBtnText: {
    fontSize: 11,
    fontWeight: '800',
  },
  graduateBtnText: {
    color: '#0f172a',
    fontSize: 11,
    fontWeight: '800',
  },
  graduateBtn: {
    backgroundColor: '#eab308',
    borderColor: '#eab308',
  },
  
  // 고도화 추가 스타일
  historySection: {
    marginBottom: 16,
  },
  timelineContainer: {
    paddingLeft: 4,
    marginTop: 6,
    width: '100%',
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 12,
    width: '100%',
  },
  timelineLeftColumn: {
    width: 20,
    alignItems: 'center',
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    width: 2,
    top: 14,
    bottom: -16,
    left: 9,
  },
  timelineNode: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    zIndex: 2,
  },
  timelineNodeInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  timelineContentCard: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1.5,
    padding: 10,
    marginLeft: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 1.5,
      },
    }),
  },
  timelineContentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timelineBadgeAndTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timelineTimeText: {
    fontSize: 9,
    fontWeight: '600',
  },
  timelineChangeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  timelineDescText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  
  presetChipRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  presetChip: {
    flex: 1,
    minWidth: width < 380 ? '20%' : '22%',
    paddingVertical: width < 380 ? 6 : 8,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChipText: {
    fontSize: width < 380 ? 10 : 11,
    fontWeight: '700',
  },
  
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginVertical: 12,
    marginBottom: 24,
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  counterValueContainer: {
    alignItems: 'center',
  },
  counterValueText: {
    fontSize: 32,
    fontWeight: '900',
  },
  counterSubText: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  
  routineModalActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalActionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnSmall: {
    borderWidth: 1.5,
  },
  modalConfirmBtnSmall: {
    // 배경색은 인라인
  },
  modalConfirmText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  
  memoLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 6,
  },
  memoInput: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 20,
  },
  
  // 배지 해금 축하 카드 스타일
  badgeCelebrateCard: {
    borderWidth: 2,
    alignItems: 'center',
    shadowColor: '#eab308',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  badgeCelebrateSub: {
    fontSize: 10,
    fontWeight: '900',
    color: '#eab308',
    letterSpacing: 2,
    marginBottom: 4,
  },
  badgeCelebrateTitle: {
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 16,
  },
  badgeIconWrapper: {
    width: 110,
    height: 110,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 16,
  },
  badgeIconOuterRing: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2.5,
    borderColor: '#eab308',
    borderStyle: 'dashed',
    opacity: 0.5,
  },
  badgeIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(234, 179, 8, 0.1)',
    borderWidth: 2,
    borderColor: '#eab308',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconEmoji: {
    fontSize: 40,
  },
  badgeNameText: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },
  badgeDescText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  badgeConditionLabel: {
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 4,
  },
  badgeConditionValue: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 20,
  },
  badgeCelebrateConfirmBtn: {
    width: '100%',
    backgroundColor: '#eab308',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  badgeCelebrateConfirmText: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
});
