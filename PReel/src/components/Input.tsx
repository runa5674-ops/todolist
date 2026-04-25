import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardTypeOptions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import { Ionicons } from '@expo/vector-icons';

type InputProps = {
  label?: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  helperText?: string;
  secureTextEntry?: boolean;
  maxLength?: number;
  editable?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
};

export default function Input({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  helperText,
  secureTextEntry = false,
  maxLength,
  editable = true,
  keyboardType,
  autoCapitalize = 'none',
}: InputProps) {
  const [focused, setFocused] = useState(false);
  // 비밀번호 보기/숨기기 토글
  const [hidePassword, setHidePassword] = useState(secureTextEntry);

  // 테두리 색상 결정
  const borderColor = error
    ? Colors.error
    : focused
      ? Colors.borderFocused
      : 'transparent';

  return (
    <View style={styles.container}>
      {/* 라벨 */}
      {label && <Text style={styles.label}>{label}</Text>}

      {/* 입력 필드 */}
      <View style={[styles.inputWrapper, { borderColor }]}>
        <TextInput
          style={[styles.input, Platform.OS === 'web' && webInputStyle]}
          placeholder={placeholder}
          placeholderTextColor={Colors.textTertiary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={hidePassword}
          maxLength={maxLength}
          editable={editable}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          autoComplete="off"
          // 웹에서 브라우저 자동완성 팝업 완전 차단
          {...(Platform.OS === 'web' && {
            'data-lpignore': 'true',
            'data-form-type': 'other',
            name: `preel-field-${Math.random().toString(36).slice(2, 8)}`,
          } as object)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />

        {/* 비밀번호 보기/숨기기 버튼 */}
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setHidePassword(!hidePassword)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={hidePassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Colors.textTertiary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* 에러 또는 도움말 */}
      {error && <Text style={styles.error}>{error}</Text>}
      {!error && helperText && <Text style={styles.helper}>{helperText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.label,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    minHeight: 48,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 0,
    margin: 0,
    lineHeight: 20,
  },
  eyeButton: {
    padding: Spacing.xs,
    marginLeft: Spacing.sm,
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  helper: {
    ...Typography.caption,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
});

// 웹 전용 스타일: 브라우저 기본 포커스 outline 제거
const webInputStyle = {
  outlineStyle: 'none',
  outlineWidth: 0,
} as const;
