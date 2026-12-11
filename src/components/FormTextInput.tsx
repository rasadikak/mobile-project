import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type KeyboardTypeOptions,
  type TextInputProps,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useAppTheme} from '../theme/useAppTheme';

interface FormTextInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur: () => void;
  placeholder: string;
  iconName: string;
  error?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  keyboardType?: KeyboardTypeOptions;
  testID?: string;
}

export function FormTextInput({
  label,
  value,
  onChangeText,
  onBlur,
  placeholder,
  iconName,
  error,
  secureTextEntry = false,
  autoCapitalize = 'none',
  keyboardType = 'default',
  testID,
}: FormTextInputProps) {
  const theme = useAppTheme();
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.label,
          theme.typography.label,
          {color: theme.colors.textPrimary, marginBottom: theme.spacing.xs},
        ]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: error ? theme.colors.danger : theme.colors.border,
            borderRadius: theme.radii.md,
            paddingLeft: theme.spacing.md,
            minHeight: theme.minTouchTarget,
          },
        ]}>
        <Icon
          name={iconName}
          size={18}
          color={error ? theme.colors.danger : theme.colors.textMuted}
          style={styles.leftIcon}
        />
        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={secureTextEntry ? hidden : false}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          keyboardType={keyboardType}
          style={[
            styles.input,
            theme.typography.body,
            {
              color: theme.colors.textPrimary,
              paddingRight: secureTextEntry ? styles.noRightPad.paddingRight : theme.spacing.md,
            },
          ]}
        />
        {secureTextEntry ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(prev => !prev)}
            style={[
              styles.eyeButton,
              {
                minWidth: theme.minTouchTarget,
                minHeight: theme.minTouchTarget,
              },
            ]}>
            <Icon
              name={hidden ? 'eye' : 'eye-off'}
              size={18}
              color={theme.colors.textMuted}
            />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? (
        <View style={[styles.errorRow, {marginTop: theme.spacing.xs}]}>
          <Icon name="alert-circle" size={14} color={theme.colors.danger} />
          <Text
            style={[
              styles.errorText,
              theme.typography.caption,
              {color: theme.colors.danger, marginLeft: theme.spacing.xs},
            ]}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {},
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  noRightPad: {
    paddingRight: 0,
  },
  eyeButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
  },
});
