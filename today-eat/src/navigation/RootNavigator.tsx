import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FridgeIcon from '../components/FridgeIcon';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import WelcomeScreen from '../screens/WelcomeScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import HomeScreen from '../screens/HomeScreen';
import RecommendScreen from '../screens/RecommendScreen';
import FridgeScreen from '../screens/FridgeScreen';
import MyPageScreen from '../screens/MyPageScreen';
import RecipeScreen from '../screens/RecipeScreen';
import PreferencesScreen from '../screens/PreferencesScreen';
import HistoryScreen from '../screens/HistoryScreen';
import { colors, fontSize, fontFamily } from '../constants/theme';

// 타입 정의
export type RootStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  MainTabs: undefined;
  Recipe: { menuName: string };
  Preferences: undefined;
  History: undefined;
};

export type TabParamList = {
  Home: undefined;
  Recommend: undefined;
  Fridge: undefined;
  MyPage: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// 탭 아이콘 매핑
const TAB_ICONS: Record<keyof TabParamList, { focused: keyof typeof Ionicons.glyphMap; default: keyof typeof Ionicons.glyphMap }> = {
  Home: { focused: 'home', default: 'home-outline' },
  Recommend: { focused: 'sparkles', default: 'sparkles-outline' },
  Fridge: { focused: 'snow', default: 'snow-outline' },
  MyPage: { focused: 'person', default: 'person-outline' },
};

// 탭 라벨
const TAB_LABELS: Record<keyof TabParamList, string> = {
  Home: '홈',
  Recommend: '추천',
  Fridge: '냉장고',
  MyPage: '마이',
};

// 하단 탭 네비게이터
function MainTabs() {
  const { colors: c } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // 탭 아이콘
        tabBarIcon: ({ focused, color, size }) => {
          // 냉장고 탭은 커스텀 SVG 아이콘
          if (route.name === 'Fridge') {
            return <FridgeIcon size={size} color={color} focused={focused} />;
          }
          const icons = TAB_ICONS[route.name];
          const iconName = focused ? icons.focused : icons.default;
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        // 탭 라벨
        tabBarLabel: TAB_LABELS[route.name],
        // 스타일
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textHint,
        tabBarStyle: {
          backgroundColor: c.surface,
          borderTopColor: c.border,
          borderTopWidth: 0.5,
        },
        tabBarLabelStyle: {
          fontSize: fontSize.caption,
          fontFamily: fontFamily.rounded,
        },
        // 헤더 스타일
        headerStyle: {
          backgroundColor: c.background,
        },
        headerTintColor: c.primary,
        headerTitleStyle: {
          fontFamily: fontFamily.rounded,
          fontSize: fontSize.body,
          color: c.textPrimary,
        },
        headerShadowVisible: false,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Recommend"
        component={RecommendScreen}
        options={{ title: '메뉴 추천' }}
      />
      <Tab.Screen
        name="Fridge"
        component={FridgeScreen}
        options={{ title: '내 냉장고' }}
      />
      <Tab.Screen
        name="MyPage"
        component={MyPageScreen}
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}

// 루트 네비게이터 (로그인 분기)
export default function RootNavigator() {
  const { colors: c } = useTheme();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: c.background }}>
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="Recipe"
            component={RecipeScreen}
            options={{
              headerShown: true,
              title: '레시피',
              headerStyle: { backgroundColor: c.background },
              headerTintColor: c.primary,
              headerTitleStyle: {
                fontFamily: fontFamily.rounded,
                fontSize: fontSize.body,
                color: c.textPrimary,
              },
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="Preferences"
            component={PreferencesScreen}
            options={{
              headerShown: true,
              title: '음식 취향 설정',
              headerStyle: { backgroundColor: c.background },
              headerTintColor: c.primary,
              headerTitleStyle: {
                fontFamily: fontFamily.rounded,
                fontSize: fontSize.body,
                color: c.textPrimary,
              },
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="History"
            component={HistoryScreen}
            options={{
              headerShown: true,
              title: '추천 히스토리',
              headerStyle: { backgroundColor: c.background },
              headerTintColor: c.primary,
              headerTitleStyle: {
                fontFamily: fontFamily.rounded,
                fontSize: fontSize.body,
                color: c.textPrimary,
              },
              headerShadowVisible: false,
            }}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{
              headerShown: true,
              title: '',
              headerStyle: { backgroundColor: c.background },
              headerTintColor: c.primary,
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="SignUp"
            component={SignUpScreen}
            options={{
              headerShown: true,
              title: '',
              headerStyle: { backgroundColor: c.background },
              headerTintColor: c.primary,
              headerShadowVisible: false,
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
