import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { commonStyles } from '../constants/theme';

export default function FridgeScreen() {
  return (
    <SafeAreaView style={commonStyles.screenContainer}>
      <View style={commonStyles.screenContent}>
        <Text style={commonStyles.screenTitle}>내 냉장고</Text>
        <Text style={commonStyles.placeholderText}>냉장고 관리 기능 준비 중...</Text>
      </View>
    </SafeAreaView>
  );
}
