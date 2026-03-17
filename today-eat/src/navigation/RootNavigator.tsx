import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import RecommendScreen from '../screens/RecommendScreen';
import FridgeScreen from '../screens/FridgeScreen';
import { colors } from '../constants/theme';

export type RootStackParamList = {
  Home: undefined;
  Recommend: undefined;
  Fridge: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Recommend"
        component={RecommendScreen}
        options={{ title: '메뉴 추천' }}
      />
      <Stack.Screen
        name="Fridge"
        component={FridgeScreen}
        options={{ title: '내 냉장고' }}
      />
    </Stack.Navigator>
  );
}
