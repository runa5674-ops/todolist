import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { commonStyles } from '../constants/theme';

export default function RecommendScreen() {
  return (
    <SafeAreaView style={commonStyles.screenContainer}>
      <View style={commonStyles.screenContent}>
        <Text style={commonStyles.screenTitle}>메뉴 추천</Text>
        <Text style={commonStyles.placeholderText}>추천 기능 준비 중...</Text>
      </View>
    </SafeAreaView>
  );
}
