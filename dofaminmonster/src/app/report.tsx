import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Platform,
  Alert,
  Modal
} from 'react-native';
import { useDopaStore } from '../store/useDopaStore';
import { themes } from '../styles/theme';
import { triggerHaptic, playSound } from '../utils/feedback';
import { requestNotificationPermission, scheduleDailyReminder, cancelAllReminders, syncNotifications } from '../utils/notifications';
import { AVATARS, AvatarInfo } from '../constants/avatars';

const PRESET_TIMES = ['09:00', '13:00', '18:00', '21:00', '22:00'];

export default function ReportScreen() {
  const store = useDopaStore();

  const purification = store.purification;
  const theme = store.theme;
  const notificationEnabled = store.notificationEnabled;
  const notificationTime = store.notificationTime;
  const setNotificationEnabled = store.setNotificationEnabled;
  const setNotificationTime = store.setNotificationTime;
  const preventiveEnabled = store.preventiveEnabled;
  const preventiveTime = store.preventiveTime;
  const setPreventiveEnabled = store.setPreventiveEnabled;

  const triggerCounts = store.triggerCounts || {};
  const dailyScores = store.dailyScores || [];
  const routines = store.routines || [];
  const retiredDopas = store.retiredDopas || [];
  const unlockedDopas = store.unlockedDopas || [];
  const history = store.history || [];
  const badges = store.badges || [];

  const currentTheme = themes[theme] || themes.dark;
  const [activeTab, setActiveTab] = useState<'report' | 'collection'>('report');
  const [selectedAvatarDetail, setSelectedAvatarDetail] = useState<AvatarInfo | null>(null);
  const [selectedBadgeDetail, setSelectedBadgeDetail] = useState<any | null>(null);

  // 오늘 날짜 구하기 (KST 기준)
  const getTodayString = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(d.getTime() - offset)).toISOString();
    return localISOTime.split('T')[0];
  };

  const todayStr = getTodayString();
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth()); // 0-indexed
  const [selectedCalDate, setSelectedCalDate] = useState<string | null>(todayStr);

  // 최근 7일 데이터 생성 (오늘의 정화도 실시간 포함)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const offset = d.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(d.getTime() - offset)).toISOString();
    const dateStr = localISOTime.split('T')[0];
    
    let score = 50; // 기본값
    if (dateStr === todayStr) {
      score = purification;
    } else {
      const archived = dailyScores.find(s => s.date === dateStr);
      if (archived) {
        score = archived.score;
      } else {
        // 이전 최근 기록을 찾아 보간
        const olderScores = dailyScores.filter(s => s.date < dateStr);
        if (olderScores.length > 0) {
          score = olderScores[olderScores.length - 1].score;
        }
      }
    }
    
    const [, month, day] = dateStr.split('-');
    const label = `${parseInt(month)}/${parseInt(day)}`;
    
    return { date: dateStr, label, score };
  });

  // 선택한 차트 막대 일자 상태
  const [selectedBarDate, setSelectedBarDate] = useState<string>(todayStr);
  const selectedData = last7Days.find(d => d.date === selectedBarDate) || last7Days[6];

  // 유혹 총 굴복 횟수 계산
  const totalSuccumb = Object.values(triggerCounts || {}).reduce((acc, curr) => acc + curr, 0);

  const reasonsList = [
    { key: 'boredom', label: '지루함', emoji: '🥱', color: '#f59e0b' },
    { key: 'stress', label: '스트레스', emoji: '⚡', color: '#ef4444' },
    { key: 'loneliness', label: '외로움/공허함', emoji: '🍂', color: '#a855f7' },
    { key: 'habit', label: '습관적 무의식', emoji: '🔄', color: '#3b82f6' },
    { key: 'peer_pressure', label: '주변 영향', emoji: '👥', color: '#10b981' }
  ];

  const reasonsWithPercent = reasonsList.map(r => {
    const count = triggerCounts?.[r.key] || 0;
    const percent = totalSuccumb > 0 ? Math.round((count / totalSuccumb) * 100) : 0;
    return { ...r, count, percent };
  });

  const sortedTriggers = [...reasonsWithPercent].sort((a, b) => b.count - a.count);
  const topTrigger = sortedTriggers[0];

  // 알림 시간 입력값 제어
  const [customTimeInput, setCustomTimeInput] = useState(notificationTime);

  useEffect(() => {
    setCustomTimeInput(notificationTime);
  }, [notificationTime]);

  // 알림 토글 핸들러
  const handleToggleNotifications = async () => {
    triggerHaptic('light');
    if (!notificationEnabled) {
      // 1. 알림 권한 확인 및 요청
      const granted = await requestNotificationPermission();
      if (!granted) {
        if (Platform.OS === 'web') {
          alert('알림 권한이 거부되었습니다. 브라우저 설정에서 권한을 허용해 주세요.');
        } else {
          Alert.alert('권한 필요', '설정에서 푸시 알림 권한을 승인해 주셔야 합니다.');
        }
        return;
      }
      
      // 2. 동기화 예약
      const success = await syncNotifications(true, notificationTime, preventiveEnabled, preventiveTime);
      if (success) {
        setNotificationEnabled(true);
        playSound('success');
      }
    } else {
      // 알림 해제
      const success = await syncNotifications(false, notificationTime, preventiveEnabled, preventiveTime);
      if (success) {
        setNotificationEnabled(false);
      }
    }
  };

  // 스마트 예방 알림 토글 핸들러
  const handleTogglePreventiveNotifications = async () => {
    triggerHaptic('light');
    if (!preventiveEnabled) {
      // 1. 알림 권한 확인 및 요청
      const granted = await requestNotificationPermission();
      if (!granted) {
        if (Platform.OS === 'web') {
          alert('알림 권한이 거부되었습니다. 브라우저 설정에서 권한을 허용해 주세요.');
        } else {
          Alert.alert('권한 필요', '설정에서 푸시 알림 권한을 승인해 주셔야 합니다.');
        }
        return;
      }

      // 2. 알림 동기화 예약
      const success = await syncNotifications(notificationEnabled, notificationTime, true, preventiveTime);
      if (success) {
        setPreventiveEnabled(true);
        playSound('success');
      }
    } else {
      // 해제
      const success = await syncNotifications(notificationEnabled, notificationTime, false, preventiveTime);
      if (success) {
        setPreventiveEnabled(false);
      }
    }
  };

  // 시간 수정 핸들러
  const handleTimeChange = async (time: string) => {
    // HH:MM 포맷 정규식 체크
    const regex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!regex.test(time)) {
      if (Platform.OS === 'web') {
        alert('올바른 시간 형식이 아닙니다. (예: 21:00)');
      } else {
        Alert.alert('입력 오류', '올바른 시간 형식(HH:MM)으로 입력해 주세요. (예: 21:00)');
      }
      setCustomTimeInput(notificationTime);
      return;
    }

    setNotificationTime(time);
    setCustomTimeInput(time);
    triggerHaptic('success');

    await syncNotifications(notificationEnabled, time, preventiveEnabled, preventiveTime);
  };

  // 통계 수치 연산
  const averageScore = Math.round(
    last7Days.reduce((acc, curr) => acc + curr.score, 0) / 7
  );

  const completedRoutinesCount = routines.filter(r => r.completed).length;

  // 정화도 막대 컬러
  const getBarColor = (score: number) => {
    if (score >= 80) return '#10b981'; // 에메랄드 그린
    if (score >= 40) return '#3b82f6'; // 코발트 블루
    return '#ec4899'; // 크림슨 핑크
  };

  // 헬퍼: 은퇴 날짜 포맷팅
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (e) {
      return isoString;
    }
  };

  // 달력 렌더링 헬퍼 데이터 계산
  const getCalendarDays = () => {
    const firstDayIndex = new Date(calYear, calMonth, 1).getDay();
    const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
    
    const daysArray = [];
    for (let i = 0; i < firstDayIndex; i++) {
      daysArray.push(null);
    }
    for (let i = 1; i <= totalDays; i++) {
      daysArray.push(i);
    }
    return daysArray;
  };

  const calDays = getCalendarDays();

  const handlePrevMonth = () => {
    triggerHaptic('light');
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear(prev => prev - 1);
    } else {
      setCalMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    triggerHaptic('light');
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear(prev => prev + 1);
    } else {
      setCalMonth(prev => prev + 1);
    }
  };

  const getCalDateData = (dateStr: string) => {
    if (dateStr === todayStr) {
      const completedCount = routines.filter(r => r.completed).length;
      const succumbCount = history.filter(h => h.type === 'succumb' && h.timestamp.startsWith(todayStr)).length;
      return {
        score: purification,
        routinesTotal: routines.length,
        routinesCompleted: completedCount,
        succumbCount,
        hasData: true
      };
    }
    const scoreItem = dailyScores.find(s => s.date === dateStr);
    if (scoreItem) {
      return {
        score: scoreItem.score,
        routinesTotal: scoreItem.routinesTotal || 0,
        routinesCompleted: scoreItem.routinesCompleted || 0,
        succumbCount: scoreItem.succumbCount || 0,
        hasData: true
      };
    }
    return null;
  };

  // 유혹에 굴복한 히스토리 추출 및 시간대 계산
  const succumbHistory = history.filter(h => h.type === 'succumb');
  const timeBuckets = {
    dawn: { label: '고요한 새벽 🌌', count: 0, hours: '00시 ~ 06시', color: '#a855f7', desc: '고요한 새벽은 마음이 약해지기 쉬운 시간대입니다. 외로움이나 공허함이 유혹으로 이어지고 있지는 않은지 성찰해 보세요. 늦은 밤에는 스마트폰을 멀리 두고 일찍 잠자리에 드는 편이 좋습니다.' },
    morning: { label: '활기찬 오전 ☀️', count: 0, hours: '06시 ~ 12시', color: '#f59e0b', desc: '오전 시간대는 하루를 시작하는 소중한 시기입니다. 혹시 일어나자마자 스마트폰을 무의식적으로 켜거나 침대에서 시간을 낭비하진 않나요? 가벼운 스트레칭과 물 한 잔으로 하루의 주도권을 되찾으세요.' },
    afternoon: { label: '활동적인 오후 🏃‍♂️', count: 0, hours: '12시 ~ 18시', color: '#3b82f6', desc: '오후 시간대는 업무나 일상에서 피로와 나른함이 밀려오는 때입니다. 습관적으로 유튜브나 쇼츠를 보며 주의를 분산시키기 쉬우니, 5분 동안 가볍게 걷거나 심호흡을 하며 주의를 한 번 환기해 주세요.' },
    evening: { label: '차분한 저녁 🌙', count: 0, hours: '18시 ~ 24시', color: '#10b981', desc: '하루의 긴장이 풀리는 저녁 시간은 가장 유혹에 빠지기 쉬운 취약점입니다. 하루 동안 고생한 나에게 자극적인 콘텐츠 대신, 따뜻한 차 한 잔을 마시거나 종이책을 읽어주는 진정한 휴식을 선물해 주세요.' }
  };

  succumbHistory.forEach(h => {
    try {
      const hour = new Date(h.timestamp).getHours();
      if (hour >= 0 && hour < 6) timeBuckets.dawn.count++;
      else if (hour >= 6 && hour < 12) timeBuckets.morning.count++;
      else if (hour >= 12 && hour < 18) timeBuckets.afternoon.count++;
      else if (hour >= 18 && hour < 24) timeBuckets.evening.count++;
    } catch (e) {}
  });

  const totalSuccumbsCount = succumbHistory.length;
  
  // 가장 빈도가 높은 시간대 찾기
  let peakBucketKey: 'dawn' | 'morning' | 'afternoon' | 'evening' = 'evening';
  let maxSuccumbCount = -1;
  Object.entries(timeBuckets).forEach(([key, bucket]) => {
    if (bucket.count > maxSuccumbCount) {
      maxSuccumbCount = bucket.count;
      peakBucketKey = key as any;
    }
  });

  const peakBucket = timeBuckets[peakBucketKey];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: currentTheme.background }]} 
      contentContainerStyle={styles.contentContainer}
    >
      {/* 탭 전환 세그먼트 */}
      <View style={[styles.tabContainer, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'report' && [styles.activeTabButton, { backgroundColor: currentTheme.accent }]]}
          onPress={() => {
            setActiveTab('report');
            triggerHaptic('light');
          }}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabButtonText, { color: activeTab === 'report' ? '#ffffff' : currentTheme.textSecondary }]}>
            📊 분석 리포트
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tabButton, activeTab === 'collection' && [styles.activeTabButton, { backgroundColor: currentTheme.accent }]]}
          onPress={() => {
            setActiveTab('collection');
            triggerHaptic('light');
          }}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabButtonText, { color: activeTab === 'collection' ? '#ffffff' : currentTheme.textSecondary }]}>
            🏆 도감 & 명예
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'report' ? (
        <View style={{ width: '100%' }}>
          {/* 7일 주간 정화 리포트 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.cardTitle, { color: currentTheme.textPrimary }]}>📊 주간 정화도 통계</Text>
            
            {/* 요약 그리드 */}
            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statEmoji}>🌱</Text>
                <Text style={[styles.statLabel, { color: currentTheme.textSecondary }]}>주간 평균 정화</Text>
                <Text style={[styles.statValue, { color: getBarColor(averageScore) }]}>{averageScore}%</Text>
              </View>
              
              <View style={styles.statBox}>
                <Text style={styles.statEmoji}>✅</Text>
                <Text style={[styles.statLabel, { color: currentTheme.textSecondary }]}>오늘의 루틴 달성</Text>
                <Text style={[styles.statValue, { color: currentTheme.textPrimary }]}>
                  {completedRoutinesCount}/{routines.length}
                </Text>
              </View>
            </View>

            {/* 차트 영역 */}
            <View style={styles.chartContainer}>
              <View style={[styles.chartGridLines, { borderColor: currentTheme.border }]}>
                <View style={[styles.gridLine, { borderColor: currentTheme.border, borderStyle: 'dashed' }]} />
                <View style={[styles.gridLine, { borderColor: currentTheme.border, borderStyle: 'dashed' }]} />
              </View>
              
              <View style={styles.barsContainer}>
                {last7Days.map((dayData) => {
                  const barHeight = (dayData.score / 100) * 140; // 최대 높이 140
                  const isSelected = dayData.date === selectedBarDate;
                  const barColor = getBarColor(dayData.score);
                  
                  return (
                    <TouchableOpacity
                      key={dayData.date}
                      style={styles.barColumn}
                      onPress={() => {
                        setSelectedBarDate(dayData.date);
                        triggerHaptic('light');
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[
                        styles.barValueText, 
                        { 
                          color: isSelected ? barColor : currentTheme.textSecondary,
                          fontWeight: isSelected ? '800' : '500'
                        }
                      ]}>
                        {dayData.score}
                      </Text>
                      
                      {/* 실제 막대 */}
                      <View style={[
                        styles.barFill, 
                        { 
                          height: Math.max(12, barHeight), 
                          backgroundColor: barColor,
                          opacity: isSelected ? 1 : 0.65,
                          borderColor: isSelected ? currentTheme.textPrimary : 'transparent',
                          borderWidth: isSelected ? 1.5 : 0
                        }
                      ]} />
                      
                      <Text style={[
                        styles.barLabelText, 
                        { 
                          color: isSelected ? currentTheme.textPrimary : currentTheme.textMuted,
                          fontWeight: isSelected ? '700' : '500'
                        }
                      ]}>
                        {dayData.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 선택된 막대 일자 상세 */}
            <View style={[styles.selectedDetailCard, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}>
              <Text style={[styles.detailDateText, { color: currentTheme.textPrimary }]}>
                📅 {selectedData.date === todayStr ? '오늘' : selectedData.date.replace(/-/g, '년 ') + '일'} 리포트
              </Text>
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: currentTheme.textSecondary }]}>정화 상태:</Text>
                <Text style={[styles.detailValue, { color: getBarColor(selectedData.score) }]}>
                  {selectedData.score >= 80 ? '천사 상태 (빛남) 👼' : selectedData.score >= 40 ? '곰돌이 상태 (평온) 🧸' : '좀비 상태 (오염) 👾'}
                </Text>
              </View>
            </View>
          </View>

          {/* 월간 디톡스 캘린더 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.cardTitle, { color: currentTheme.textPrimary }]}>📅 월간 디톡스 캘린더</Text>
            <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary, marginBottom: 16 }]}>
              일별 정화 현황을 한눈에 모니터링합니다. 정화 성공(🟢), 오염(🔴), 미접속(⚪)
            </Text>

            {/* 월 선택 헤더 */}
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={handlePrevMonth} style={[styles.monthNavBtn, { borderColor: currentTheme.border }]}>
                <Text style={[styles.monthNavText, { color: currentTheme.textPrimary }]}>◀</Text>
              </TouchableOpacity>
              <Text style={[styles.monthTitle, { color: currentTheme.textPrimary }]}>
                {calYear}년 {calMonth + 1}월
              </Text>
              <TouchableOpacity onPress={handleNextMonth} style={[styles.monthNavBtn, { borderColor: currentTheme.border }]}>
                <Text style={[styles.monthNavText, { color: currentTheme.textPrimary }]}>▶</Text>
              </TouchableOpacity>
            </View>

            {/* 요일 헤더 */}
            <View style={styles.weekDaysRow}>
              {['일', '월', '화', '수', '목', '금', '토'].map((d, index) => (
                <Text 
                  key={d} 
                  style={[
                    styles.weekDayLabel, 
                    { 
                      color: index === 0 ? '#ef4444' : index === 6 ? '#3b82f6' : currentTheme.textMuted 
                    }
                  ]}
                >
                  {d}
                </Text>
              ))}
            </View>

            {/* 달력 그리드 */}
            <View style={styles.daysGrid}>
              {calDays.map((dayNum, index) => {
                if (dayNum === null) {
                  return <View key={`empty-${index}`} style={styles.dayCellContainer} />;
                }

                const dayStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const dayData = getCalDateData(dayStr);
                const isSelected = selectedCalDate === dayStr;

                let dotColor = '#94a3b8'; // 미접속 (⚪)
                let cellBg = 'transparent';
                let borderCol = 'transparent';
                
                if (dayData) {
                  if (dayData.score >= 40) {
                    dotColor = '#10b981'; // 정화 성공 (🟢)
                    cellBg = theme === 'dark' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.06)';
                    borderCol = theme === 'dark' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.15)';
                  } else {
                    dotColor = '#ef4444'; // 오염 (🔴)
                    cellBg = theme === 'dark' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.06)';
                    borderCol = theme === 'dark' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.15)';
                  }
                }

                return (
                  <View key={`day-${dayNum}`} style={styles.dayCellContainer}>
                    <TouchableOpacity
                      style={[
                        styles.dayCell,
                        { 
                          backgroundColor: cellBg,
                          borderColor: isSelected ? currentTheme.accent : borderCol,
                          borderWidth: isSelected ? 2 : 1.5,
                        }
                      ]}
                      onPress={() => {
                        setSelectedCalDate(dayStr);
                        triggerHaptic('light');
                      }}
                      activeOpacity={0.7}
                    >
                      <Text 
                        style={[
                          styles.dayNumText, 
                          { 
                            color: isSelected 
                              ? currentTheme.accent
                              : index % 7 === 0 
                              ? '#ef4444' 
                              : index % 7 === 6 
                              ? '#3b82f6' 
                              : currentTheme.textPrimary,
                            fontWeight: isSelected ? '900' : '600'
                          }
                        ]}
                      >
                        {dayNum}
                      </Text>
                      <View style={[styles.dayStatusDot, { backgroundColor: dotColor }]} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>

            {/* 선택일자 디테일 카드 */}
            {selectedCalDate && (() => {
              const dayData = getCalDateData(selectedCalDate);
              const [y, m, d] = selectedCalDate.split('-');
              const displayDate = `${parseInt(y)}년 ${parseInt(m)}월 ${parseInt(d)}일`;
              
              return (
                <View style={[styles.calendarDetailCard, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}>
                  <Text style={[styles.detailDateText, { color: currentTheme.textPrimary }]}>
                    📅 {displayDate} 기록 상세
                  </Text>
                  {dayData ? (
                    <View style={styles.calDetailBody}>
                      <View style={[styles.calDetailRow, { backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#ffffff', borderColor: currentTheme.border, borderWidth: 1 }]}>
                        <Text style={[styles.detailLabel, { color: currentTheme.textSecondary }]}>하루 정화도:</Text>
                        <Text style={[styles.detailValue, { color: getBarColor(dayData.score) }]}>
                          {dayData.score}% ({dayData.score >= 80 ? '천사 👼' : dayData.score >= 40 ? '곰돌이 🧸' : '좀비 👾'})
                        </Text>
                      </View>
                      <View style={[styles.calDetailRow, { backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#ffffff', borderColor: currentTheme.border, borderWidth: 1 }]}>
                        <Text style={[styles.detailLabel, { color: currentTheme.textSecondary }]}>루틴 달성률:</Text>
                        <Text style={[styles.detailValue, { color: currentTheme.textPrimary }]}>
                          {dayData.routinesCompleted} / {dayData.routinesTotal}
                        </Text>
                      </View>
                      <View style={[styles.calDetailRow, { backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#ffffff', borderColor: currentTheme.border, borderWidth: 1 }]}>
                        <Text style={[styles.detailLabel, { color: currentTheme.textSecondary }]}>유혹 굴복 횟수:</Text>
                        <Text style={[styles.detailValue, { color: dayData.succumbCount > 0 ? '#ef4444' : currentTheme.textPrimary }]}>
                          {dayData.succumbCount}회
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <Text style={[styles.noCalDataText, { color: currentTheme.textMuted }]}>
                      ⚪ 해당 일자의 디톡스 접속 및 수행 기록이 없습니다.
                    </Text>
                  )}
                </View>
              );
            })()}
          </View>

          {/* 유혹 취약성 원인 분석 카드 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.cardTitle, { color: currentTheme.textPrimary }]}>🎯 유혹 취약 원인 분석</Text>
            <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary, marginBottom: 16 }]}>
              내가 유혹에 흔들리는 내면의 상태를 분석합니다.
            </Text>

            {totalSuccumb === 0 ? (
              <View style={styles.emptyTriggerContainer}>
                <Text style={styles.emptyTriggerEmoji}>🛡️</Text>
                <Text style={[styles.emptyTriggerTitle, { color: currentTheme.textPrimary }]}>유혹에 굴복한 기록이 없습니다</Text>
                <Text style={[styles.emptyTriggerDesc, { color: currentTheme.textSecondary }]}>
                  도파민 디톡스를 완벽히 수행 중이시군요! 유혹을 차단하고 맑은 정신을 유지하세요.
                </Text>
              </View>
            ) : (
              <View>
                {/* 통계 막대 리스트 */}
                <View style={styles.triggerBarList}>
                  {reasonsWithPercent.map((reason) => (
                    <View key={reason.key} style={styles.triggerBarRow}>
                      <View style={styles.triggerLabelRow}>
                        <Text style={[styles.triggerLabelText, { color: currentTheme.textPrimary }]}>
                          {reason.emoji} {reason.label}
                        </Text>
                        <Text style={[styles.triggerCountText, { color: currentTheme.textSecondary }]}>
                          {reason.count}회 ({reason.percent}%)
                        </Text>
                      </View>
                      <View style={[styles.triggerTrack, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}>
                        <View 
                          style={[
                            styles.triggerFill, 
                            { 
                              width: `${reason.percent}%`, 
                              backgroundColor: reason.color 
                            }
                          ]} 
                        />
                      </View>
                    </View>
                  ))}
                </View>

                {/* 정밀 진단 인사이트 */}
                {topTrigger && topTrigger.count > 0 && (
                  <View 
                    style={[
                      styles.insightCard, 
                      { 
                        backgroundColor: theme === 'dark' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(239, 68, 68, 0.03)', 
                        borderColor: 'rgba(239, 68, 68, 0.2)' 
                      }
                    ]}
                  >
                    <Text style={[styles.insightText, { color: currentTheme.textPrimary }]}>
                      ⚠️ 분석 진단: 당신은 <Text style={{ color: '#ef4444', fontWeight: 'bold' }}>[{topTrigger.label}]</Text> 상황에서 유혹에 노출될 확률이 가장 높습니다.
                    </Text>
                    <Text style={[styles.insightSubText, { color: currentTheme.textSecondary }]}>
                      다음 번에 {topTrigger.label}을(를) 느낄 때는 스마트폰을 멀리 두고 5분짜리 대체 루틴(가벼운 스트레칭 등)을 미리 예약하여 극복해 보세요!
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* 내 마음이 흔들리는 시간대 분석 카드 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.cardTitle, { color: currentTheme.textPrimary }]}>🌙 내 마음이 흔들리는 시간</Text>
            <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary, marginBottom: 16 }]}>
              시간대별 유혹 기록을 바탕으로 취약한 시점을 치유 관점으로 진단합니다.
            </Text>

            {totalSuccumbsCount === 0 ? (
              <View style={styles.emptyTriggerContainer}>
                <Text style={styles.emptyTriggerEmoji}>🕊️</Text>
                <Text style={[styles.emptyTriggerTitle, { color: currentTheme.textPrimary }]}>흔들린 기록이 없습니다</Text>
                <Text style={[styles.emptyTriggerDesc, { color: currentTheme.textSecondary }]}>
                  마음의 중심을 참 아름답게 지키고 계시네요. 맑은 기운을 끝까지 유지하시기 바랍니다.
                </Text>
              </View>
            ) : (
              <View>
                {/* 4대 시간대 분포 미니 바 */}
                <View style={styles.timeDistributionContainer}>
                  {Object.entries(timeBuckets).map(([key, bucket]) => {
                    const percent = Math.round((bucket.count / totalSuccumbsCount) * 100);
                    return (
                      <View key={key} style={styles.timeRow}>
                        <View style={styles.timeLabelRow}>
                          <Text style={[styles.timeLabelText, { color: currentTheme.textPrimary }]}>
                            {bucket.label} ({bucket.hours})
                          </Text>
                          <Text style={[styles.timeCountText, { color: currentTheme.textSecondary }]}>
                            {bucket.count}회 ({percent}%)
                          </Text>
                        </View>
                        <View style={[styles.timeBarTrack, { backgroundColor: currentTheme.background, borderColor: currentTheme.border }]}>
                          <View 
                            style={[
                              styles.timeBarFill, 
                              { 
                                width: `${percent}%`, 
                                backgroundColor: bucket.color 
                              }
                            ]} 
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>

                {/* 피크 시간대 진단 감성 조언 */}
                <View 
                  style={[
                    styles.healingCard, 
                    { 
                      backgroundColor: theme === 'dark' ? 'rgba(59, 130, 246, 0.05)' : 'rgba(59, 130, 246, 0.03)', 
                      borderColor: 'rgba(59, 130, 246, 0.2)' 
                    }
                  ]}
                >
                  <Text style={[styles.healingTitle, { color: peakBucket.color }]}>
                    💡 감성 진단: {peakBucket.label}에 마음이 가장 잘 흔들립니다.
                  </Text>
                  <Text style={[styles.healingDesc, { color: currentTheme.textPrimary }]}>
                    {peakBucket.desc}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* 리마인더 푸시 알림 카드 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <View style={styles.notificationHeader}>
              <View>
                <Text style={[styles.cardTitle, { color: currentTheme.textPrimary, marginBottom: 4 }]}>⏰ 디톡스 알림 리마인더</Text>
                <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary }]}>
                  자극적인 유혹을 억제하고 정화를 환기합니다.
                </Text>
              </View>

              {/* 알림 켜기/끄기 토글 버튼 */}
              <TouchableOpacity
                style={[
                  styles.toggleOuter,
                  { 
                    backgroundColor: notificationEnabled ? '#10b981' : currentTheme.background,
                    borderColor: currentTheme.border
                  }
                ]}
                onPress={handleToggleNotifications}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.toggleInner,
                  { 
                    transform: [{ translateX: notificationEnabled ? 20 : 0 }],
                    backgroundColor: '#ffffff'
                  }
                ]} />
              </TouchableOpacity>
            </View>

            {notificationEnabled && (
              <View style={styles.notificationSettings}>
                <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
                
                <Text style={[styles.settingLabel, { color: currentTheme.textPrimary }]}>🎯 푸시 발송 시간 선택</Text>
                
                {/* 프리셋 시간 선택 */}
                <View style={styles.presetContainer}>
                  {PRESET_TIMES.map((time) => {
                    const isSelected = notificationTime === time;
                    return (
                      <TouchableOpacity
                        key={time}
                        style={[
                          styles.presetBtn,
                          { 
                            backgroundColor: isSelected ? currentTheme.accent : currentTheme.background,
                            borderColor: isSelected ? currentTheme.accent : currentTheme.border
                          }
                        ]}
                        onPress={() => handleTimeChange(time)}
                      >
                        <Text style={[
                          styles.presetText, 
                          { color: isSelected ? '#ffffff' : currentTheme.textSecondary }
                        ]}>
                          {time}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* 커스텀 시간 입력 */}
                <View style={styles.customTimeRow}>
                  <Text style={[styles.customTimeLabel, { color: currentTheme.textSecondary }]}>
                    직접 시간 입력:
                  </Text>
                  <TextInput
                    style={[
                      styles.timeInput,
                      { 
                        backgroundColor: currentTheme.background, 
                        borderColor: currentTheme.border,
                        color: currentTheme.textPrimary
                      }
                    ]}
                    value={customTimeInput}
                    onChangeText={setCustomTimeInput}
                    placeholder="21:00"
                    placeholderTextColor={currentTheme.textMuted}
                    onSubmitEditing={() => handleTimeChange(customTimeInput)}
                    maxLength={5}
                  />
                  <TouchableOpacity
                    style={[styles.timeSaveBtn, { backgroundColor: currentTheme.accent }]}
                    onPress={() => handleTimeChange(customTimeInput)}
                  >
                    <Text style={styles.timeSaveText}>적용</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* 스마트 예방 알림 섹션 */}
            <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
            
            <View style={styles.notificationHeader}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={[styles.cardTitle, { color: currentTheme.textPrimary, marginBottom: 4 }]}>🍵 스마트 예방 알림 (Opt-in)</Text>
                <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary }]}>
                  과거 유혹 굴복 시간대를 분석하여 1시간 전 마음에 쉼표를 주는 치유 알림을 받습니다.
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.toggleOuter,
                  { 
                    backgroundColor: preventiveEnabled ? '#10b981' : currentTheme.background,
                    borderColor: currentTheme.border
                  }
                ]}
                onPress={handleTogglePreventiveNotifications}
                activeOpacity={0.8}
              >
                <View style={[
                  styles.toggleInner,
                  { 
                    transform: [{ translateX: preventiveEnabled ? 20 : 0 }],
                    backgroundColor: '#ffffff'
                  }
                ]} />
              </TouchableOpacity>
            </View>

            {preventiveEnabled && (
              <View style={styles.preventiveSettings}>
                <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
                <View style={[styles.healingInfoBox, { backgroundColor: theme === 'dark' ? 'rgba(16, 185, 129, 0.05)' : 'rgba(16, 185, 129, 0.02)' }]}>
                  {totalSuccumbsCount > 0 ? (
                    <Text style={[styles.preventiveInfoText, { color: currentTheme.textPrimary }]}>
                      📊 분석 결과, 회원님은 주로 <Text style={{ color: '#10b981', fontWeight: 'bold' }}>[{peakBucket.label.split(' ')[0]}]</Text> 시간대에 흔들리는 경향이 있습니다. 이에 따라 1시간 전인 <Text style={{ color: currentTheme.accent, fontWeight: 'bold' }}>[{preventiveTime}]</Text>에 차분한 예방 메시지를 예약했습니다.
                    </Text>
                  ) : (
                    <Text style={[styles.preventiveInfoText, { color: currentTheme.textMuted }]}>
                      ℹ️ 아직 유혹 굴복 기록이 없어 기본 시간인 <Text style={{ color: currentTheme.accent, fontWeight: 'bold' }}>[저녁 21:00]</Text>에 알림이 예약되었습니다. 기록이 쌓이면 맞춤 시간으로 자동 업데이트됩니다.
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.collectionContainer}>
          {/* 도감 (Dopa Book) 섹션 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.cardTitle, { color: currentTheme.textPrimary }]}>
              📚 도감 해제 현황 ({unlockedDopas.length} / 15)
            </Text>
            <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary, marginBottom: 16 }]}>
              정화 활동을 통해 15종의 다양한 진화 형태를 모두 수집해 보세요! (카드 터치 시 상세 조건 확인)
            </Text>
            
            <View style={styles.avatarGrid}>
              {AVATARS.map((avatar) => {
                const isUnlocked = unlockedDopas.includes(avatar.name);
                return (
                  <TouchableOpacity
                    key={`${avatar.level}-${avatar.type}`}
                    style={[
                      styles.avatarGridItem,
                      { backgroundColor: currentTheme.background, borderColor: currentTheme.border }
                    ]}
                    onPress={() => {
                      setSelectedAvatarDetail(avatar);
                      triggerHaptic('light');
                    }}
                    activeOpacity={0.7}
                  >
                    {isUnlocked ? (
                      <>
                        <View style={[styles.gridEmojiCircle, { backgroundColor: avatar.gradient[0] }]}>
                          <Text style={styles.gridEmojiText}>{avatar.emoji}</Text>
                        </View>
                        <Text style={[styles.gridNameText, { color: currentTheme.textPrimary }]} numberOfLines={1}>
                          {avatar.name.split(' ').slice(0, -1).join(' ') || avatar.name}
                        </Text>
                      </>
                    ) : (
                      <>
                        <View style={[styles.gridEmojiCircle, styles.gridEmojiCircleLocked]}>
                          <Text style={styles.gridEmojiTextLocked}>🔒</Text>
                        </View>
                        <Text style={[styles.gridNameText, { color: currentTheme.textMuted }]} numberOfLines={1}>
                          미해제 도파
                        </Text>
                      </>
                    )}
                    <View style={[styles.gridBadge, isUnlocked ? { backgroundColor: 'rgba(59, 130, 246, 0.15)' } : { backgroundColor: 'rgba(148, 163, 184, 0.1)' }]}>
                      <Text style={[styles.gridBadgeText, { color: isUnlocked ? currentTheme.accent : currentTheme.textMuted }]}>
                        LV.{avatar.level}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* 명예의 전당 (Hall of Fame) 섹션 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.cardTitle, { color: currentTheme.textPrimary }]}>
              🏆 명예의 전당 (Hall of Fame)
            </Text>
            <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary, marginBottom: 16 }]}>
              레벨 5 이상 달성 후 명예롭게 졸업을 완수한 전설적인 도파들입니다.
            </Text>

            {retiredDopas.length === 0 ? (
              <View style={styles.emptyHallContainer}>
                <Text style={styles.emptyHallEmoji}>🎖️</Text>
                <Text style={[styles.emptyHallTitle, { color: currentTheme.textPrimary }]}>아직 명예로운 졸업생이 없습니다</Text>
                <Text style={[styles.emptyHallDesc, { color: currentTheme.textSecondary }]}>
                  도파를 레벨 5 이상으로 성장시킨 뒤, 대시보드 카드 하단의 \'명예의 전당 등록\'을 통해 첫 졸업생을 헌액해 보세요!
                </Text>
              </View>
            ) : (
              <View style={styles.hallList}>
                {retiredDopas.map((dopa) => (
                  <View 
                    key={dopa.id} 
                    style={[
                      styles.hallItem, 
                      { backgroundColor: currentTheme.background, borderColor: currentTheme.border }
                    ]}
                  >
                    <View style={styles.hallLeft}>
                      <View style={styles.hallEmojiCircle}>
                        <Text style={styles.hallEmoji}>{dopa.emoji}</Text>
                      </View>
                      <View style={styles.hallInfo}>
                        <Text style={[styles.hallName, { color: currentTheme.textPrimary }]}>
                          {dopa.name}
                        </Text>
                        <Text style={[styles.hallDate, { color: currentTheme.textSecondary }]}>
                          졸업일: {formatDate(dopa.retiredAt)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.hallRight}>
                      <View style={[styles.hallBadge, { backgroundColor: 'rgba(234, 179, 8, 0.15)' }]}>
                        <Text style={styles.hallBadgeText}>LV.{dopa.level}</Text>
                      </View>
                      <View style={[styles.hallBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                        <Text style={[styles.hallBadgeText, { color: '#10b981' }]}>💧 {dopa.purification}%</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* 나의 업적 배지 섹션 */}
          <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, marginTop: 20 }]}>
            <Text style={[styles.cardTitle, { color: currentTheme.textPrimary }]}>
              🏅 나의 업적 배지 ({badges.filter(b => b.unlockedAt).length} / {badges.length})
            </Text>
            <Text style={[styles.cardSubTitle, { color: currentTheme.textSecondary, marginBottom: 16 }]}>
              디톡스 성장에 따라 획득한 업적 훈장들입니다. (배지 터치 시 상세 조건 확인)
            </Text>

            <View style={styles.badgeGrid}>
              {badges.map((badge) => {
                const isUnlocked = !!badge.unlockedAt;
                const badgeBg = isUnlocked 
                  ? (theme === 'dark' ? 'rgba(234, 179, 8, 0.08)' : 'rgba(234, 179, 8, 0.04)')
                  : currentTheme.background;
                const badgeBorder = isUnlocked ? '#eab308' : currentTheme.border;
                const badgeOpacity = isUnlocked ? 1 : 0.4;

                return (
                  <TouchableOpacity
                    key={badge.id}
                    style={[
                      styles.badgeGridItem,
                      { 
                        backgroundColor: badgeBg, 
                        borderColor: badgeBorder,
                        borderWidth: 1.5,
                        opacity: badgeOpacity,
                      },
                      isUnlocked && Platform.select({
                        web: {
                          boxShadow: '0 6px 16px rgba(234, 179, 8, 0.25)'
                        } as any,
                        ios: {
                          shadowColor: '#eab308',
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.3,
                          shadowRadius: 8,
                        }
                      })
                    ]}
                    onPress={() => {
                      setSelectedBadgeDetail(badge);
                      triggerHaptic('light');
                    }}
                    activeOpacity={0.7}
                  >
                    {isUnlocked ? (
                      <>
                        <View style={[styles.badgeEmojiCircle, { backgroundColor: 'rgba(234, 179, 8, 0.15)', borderColor: '#eab308' }]}>
                          <Text style={styles.badgeEmojiText}>{badge.emoji}</Text>
                        </View>
                        <Text style={[styles.badgeNameText, { color: currentTheme.textPrimary }]} numberOfLines={1}>
                          {badge.name.split(' ').slice(0, -1).join(' ') || badge.name}
                        </Text>
                      </>
                    ) : (
                      <>
                        <View style={[styles.badgeEmojiCircle, styles.badgeEmojiCircleLocked]}>
                          <Text style={styles.badgeEmojiTextLocked}>🔒</Text>
                        </View>
                        <Text style={[styles.badgeNameText, { color: currentTheme.textMuted }]} numberOfLines={1}>
                          잠긴 배지
                        </Text>
                      </>
                    )}
                    <View style={[styles.badgeGridStatus, isUnlocked ? { backgroundColor: 'rgba(16, 185, 129, 0.15)' } : { backgroundColor: 'rgba(148, 163, 184, 0.1)' }]}>
                      <Text style={[styles.badgeGridStatusText, { color: isUnlocked ? '#10b981' : currentTheme.textMuted }]}>
                        {isUnlocked ? '해금됨' : '잠김'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      )}

      {/* 도감 정보 상세 모달 */}
      <Modal
        visible={selectedAvatarDetail !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedAvatarDetail(null)}
      >
        <View style={styles.modalOverlay}>
          {selectedAvatarDetail && (() => {
            const isUnlocked = unlockedDopas.includes(selectedAvatarDetail.name);
            const conditionText = selectedAvatarDetail.type === 'high'
              ? `레벨 ${selectedAvatarDetail.level} 및 정화도 80% 이상 달성`
              : selectedAvatarDetail.type === 'normal'
              ? `레벨 ${selectedAvatarDetail.level} 및 정화도 40% ~ 79% 달성`
              : `레벨 ${selectedAvatarDetail.level} 및 정화도 40% 미만 달성`;

            return (
              <View style={[styles.modalCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                <View style={styles.modalAvatarHeader}>
                  <View style={[styles.modalEmojiCircle, isUnlocked ? { backgroundColor: selectedAvatarDetail.gradient[0] } : styles.gridEmojiCircleLocked]}>
                    <Text style={styles.modalEmojiText}>{isUnlocked ? selectedAvatarDetail.emoji : '🔒'}</Text>
                  </View>
                  <Text style={[styles.modalAvatarTitle, { color: isUnlocked ? selectedAvatarDetail.gradient[0] : currentTheme.textMuted }]}>
                    {isUnlocked ? selectedAvatarDetail.name : '미해제 캐릭터'}
                  </Text>
                </View>

                <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />

                <View style={styles.modalDetailBody}>
                  <Text style={[styles.detailBodyLabel, { color: currentTheme.textSecondary }]}>해제 요건</Text>
                  <Text style={[styles.detailBodyValue, { color: isUnlocked ? '#10b981' : '#f43f5e' }]}>
                    {isUnlocked ? '🎉 해제 완료!' : `🔒 ${conditionText}`}
                  </Text>

                  <Text style={[styles.detailBodyLabel, { color: currentTheme.textSecondary, marginTop: 12 }]}>캐릭터 특징</Text>
                  <Text style={[styles.detailBodyDesc, { color: currentTheme.textPrimary }]}>
                    {isUnlocked ? selectedAvatarDetail.desc : '아직 발견되지 않은 신비로운 도파입니다. 정화도를 조절하고 레벨을 올려 도감을 해제하세요!'}
                  </Text>
                </View>

                <TouchableOpacity 
                  style={[styles.modalCancelBtn, { backgroundColor: currentTheme.background, borderColor: currentTheme.border, marginTop: 20 }]}
                  onPress={() => {
                    setSelectedAvatarDetail(null);
                    triggerHaptic('light');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.modalCancelText, { color: currentTheme.textSecondary }]}>닫기</Text>
                </TouchableOpacity>
              </View>
            );
          })()}
        </View>
      </Modal>

      {/* 업적 배지 상세 모달 */}
      <Modal
        visible={selectedBadgeDetail !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedBadgeDetail(null)}
      >
        <View style={styles.modalOverlay}>
          {selectedBadgeDetail && (() => {
            const isUnlocked = !!selectedBadgeDetail.unlockedAt;
            return (
              <View style={[styles.modalCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                <View style={styles.modalAvatarHeader}>
                  <View style={[styles.modalEmojiCircle, isUnlocked ? { backgroundColor: 'rgba(234, 179, 8, 0.15)', borderColor: '#eab308' } : styles.gridEmojiCircleLocked]}>
                    <Text style={styles.modalEmojiText}>{isUnlocked ? selectedBadgeDetail.emoji : '🔒'}</Text>
                  </View>
                  <Text style={[styles.modalAvatarTitle, { color: isUnlocked ? '#eab308' : currentTheme.textMuted }]}>
                    {selectedBadgeDetail.name}
                  </Text>
                </View>

                <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />

                <View style={styles.modalDetailBody}>
                  <Text style={[styles.detailBodyLabel, { color: currentTheme.textSecondary }]}>해금 조건</Text>
                  <Text style={[styles.detailBodyValue, { color: isUnlocked ? '#10b981' : '#f43f5e' }]}>
                    {selectedBadgeDetail.conditionDesc} ({isUnlocked ? '해금 완료! 🎉' : '미완료 🔒'})
                  </Text>

                  <Text style={[styles.detailBodyLabel, { color: currentTheme.textSecondary, marginTop: 12 }]}>배지 설명</Text>
                  <Text style={[styles.detailBodyDesc, { color: currentTheme.textPrimary }]}>
                    {selectedBadgeDetail.description}
                  </Text>

                  {isUnlocked && selectedBadgeDetail.unlockedAt && (
                    <>
                      <Text style={[styles.detailBodyLabel, { color: currentTheme.textSecondary, marginTop: 12 }]}>획득 일자</Text>
                      <Text style={[styles.detailBodyDesc, { color: currentTheme.textPrimary }]}>
                        {formatDate(selectedBadgeDetail.unlockedAt)}
                      </Text>
                    </>
                  )}
                </View>

                <TouchableOpacity 
                  style={[styles.modalCancelBtn, { backgroundColor: currentTheme.background, borderColor: currentTheme.border, marginTop: 20 }]}
                  onPress={() => {
                    setSelectedBadgeDetail(null);
                    triggerHaptic('light');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.modalCancelText, { color: currentTheme.textSecondary }]}>닫기</Text>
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
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  cardSubTitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.06)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  chartContainer: {
    height: 190,
    justifyContent: 'flex-end',
    position: 'relative',
    marginBottom: 16,
  },
  chartGridLines: {
    position: 'absolute',
    top: 30,
    bottom: 30,
    left: 0,
    right: 0,
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  gridLine: {
    borderBottomWidth: 1,
    width: '100%',
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
    zIndex: 1,
  },
  barColumn: {
    alignItems: 'center',
    width: '12%',
  },
  barValueText: {
    fontSize: 9,
    marginBottom: 4,
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barLabelText: {
    fontSize: 10,
    marginTop: 6,
  },
  selectedDetailCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  detailDateText: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  detailRow: {
    flexDirection: 'row',
    gap: 6,
  },
  detailLabel: {
    fontSize: 12,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleOuter: {
    width: 46,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    padding: 2,
    justifyContent: 'center',
  },
  toggleInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  notificationSettings: {
    marginTop: 10,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  presetContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 14,
  },
  presetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '600',
  },
  customTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customTimeLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  timeInput: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 13,
    width: 70,
    textAlign: 'center',
  },
  timeSaveBtn: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  timeSaveText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  
  emptyTriggerContainer: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTriggerEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTriggerTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptyTriggerDesc: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  triggerBarList: {
    gap: 12,
    marginBottom: 16,
  },
  triggerBarRow: {
    width: '100%',
  },
  triggerLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  triggerLabelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  triggerCountText: {
    fontSize: 11,
    fontWeight: '600',
  },
  triggerTrack: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  triggerFill: {
    height: '100%',
    borderRadius: 6,
  },
  insightCard: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 12,
    marginTop: 8,
  },
  insightText: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 4,
  },
  insightSubText: {
    fontSize: 11,
    lineHeight: 16,
  },
  
  // 탭 관련 스타일
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 4,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTabButton: {
    // 테마 accent 배경색은 인라인으로 적용
  },
  tabButtonText: {
    fontSize: 13,
    fontWeight: '800',
  },

  // 도감 관련 스타일
  collectionContainer: {
    width: '100%',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 8,
  },
  avatarGridItem: {
    width: '31%',
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  gridEmojiCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  gridEmojiCircleLocked: {
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
    borderColor: 'transparent',
  },
  gridEmojiText: {
    fontSize: 24,
  },
  gridEmojiTextLocked: {
    fontSize: 18,
  },
  gridNameText: {
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  gridBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  gridBadgeText: {
    fontSize: 9,
    fontWeight: '800',
  },

  // 명예의 전당 관련 스타일
  emptyHallContainer: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyHallEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyHallTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptyHallDesc: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  hallList: {
    gap: 10,
  },
  hallItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  hallLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  hallEmojiCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(234, 179, 8, 0.1)',
    borderWidth: 1.5,
    borderColor: '#eab308',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hallEmoji: {
    fontSize: 20,
  },
  hallInfo: {
    flex: 1,
  },
  hallName: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  hallDate: {
    fontSize: 11,
  },
  hallRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hallBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  hallBadgeText: {
    color: '#eab308',
    fontSize: 10,
    fontWeight: '800',
  },

  // 모달 관련 추가 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '90%',
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 20,
  },
  modalAvatarHeader: {
    alignItems: 'center',
    marginBottom: 10,
  },
  modalEmojiCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  modalEmojiText: {
    fontSize: 32,
  },
  modalAvatarTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },
  modalDetailBody: {
    width: '100%',
    marginTop: 10,
  },
  detailBodyLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailBodyValue: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 4,
  },
  detailBodyDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  modalCancelBtn: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  modalCancelText: {
    fontSize: 13,
    fontWeight: '800',
  },
  // 캘린더 관련 스타일
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  monthNavBtn: {
    borderWidth: 1.5,
    borderRadius: 8,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthNavText: {
    fontSize: 12,
    fontWeight: '800',
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '900',
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekDayLabel: {
    width: '14.2%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  dayCellContainer: {
    width: '14.28%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  dayCell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  selectedDayCell: {
    borderWidth: 2,
  },
  dayNumText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dayStatusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    position: 'absolute',
    bottom: 2,
  },
  calendarDetailCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginTop: 12,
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
  calDetailBody: {
    marginTop: 8,
    gap: 6,
  },
  calDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noCalDataText: {
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
    fontStyle: 'italic',
  },

  // 배지 그리드 관련 스타일
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  badgeGridItem: {
    width: '31.3%',
    marginHorizontal: '1%',
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeEmojiCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    borderWidth: 1.5,
  },
  badgeEmojiCircleLocked: {
    backgroundColor: 'rgba(148, 163, 184, 0.08)',
    borderColor: 'transparent',
  },
  badgeEmojiText: {
    fontSize: 22,
  },
  badgeEmojiTextLocked: {
    fontSize: 16,
  },
  badgeNameText: {
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  badgeGridStatus: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeGridStatusText: {
    fontSize: 9,
    fontWeight: '800',
  },

  // 유혹 취약 시간 및 예방 알림 스타일
  timeDistributionContainer: {
    gap: 12,
    marginBottom: 16,
  },
  timeRow: {
    width: '100%',
  },
  timeLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  timeLabelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeCountText: {
    fontSize: 11,
    fontWeight: '600',
  },
  timeBarTrack: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  timeBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  healingCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 12,
    marginTop: 8,
  },
  healingTitle: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
    marginBottom: 6,
  },
  healingDesc: {
    fontSize: 12,
    lineHeight: 18,
  },
  preventiveSettings: {
    marginTop: 10,
  },
  healingInfoBox: {
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  preventiveInfoText: {
    fontSize: 12,
    lineHeight: 18,
  },
});
