import React, {useEffect} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Feather';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppDispatch, useAppSelector} from '../../../app/store';
import {FormTextInput} from '../../../components/FormTextInput';
import type {AuthStackParamList} from '../../../navigation/types';
import {useAppTheme} from '../../../theme/useAppTheme';
import {AUTH_FORM_MAX_WIDTH} from '../../../utils/responsive';
import {clearAuthError, loginThunk} from '../authSlice';
import {loginSchema, type LoginFormValues} from '../validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({navigation, route}: Props) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const {authLoading, error, registrationMessage} = useAppSelector(
    state => state.auth,
  );

  const prefilledUsername = route.params?.prefilledUsername ?? '';

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: prefilledUsername,
      password: '',
    },
  });

  useEffect(() => {
    if (prefilledUsername) {
      setValue('username', prefilledUsername);
    }
  }, [prefilledUsername, setValue]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = (values: LoginFormValues) => {
    dispatch(loginThunk(values));
  };

  const handleFillDemo = () => {
    dispatch(clearAuthError());
    setValue('username', 'emilys', {shouldValidate: true});
    setValue('password', 'emilyspass', {shouldValidate: true});
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, {backgroundColor: theme.colors.background}]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {padding: theme.spacing.xl},
          ]}
          keyboardShouldPersistTaps="handled">
          <View
            style={[
              styles.card,
              {
                maxWidth: AUTH_FORM_MAX_WIDTH,
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.lg,
                padding: theme.spacing.xl,
              },
            ]}>
            <View style={styles.brandHeader}>
              <View
                style={[
                  styles.logoBadge,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radii.full,
                  },
                ]}>
                <Icon name="compass" size={28} color={theme.colors.primary} />
              </View>
              <Text
                style={[
                  theme.typography.display,
                  {
                    color: theme.colors.textPrimary,
                    marginTop: theme.spacing.md,
                  },
                ]}>
                Orbit
              </Text>
              <Text
                style={[
                  theme.typography.bodySmall,
                  styles.subtitle,
                  {
                    color: theme.colors.textSecondary,
                    marginTop: theme.spacing.xs,
                  },
                ]}>
                Spaceflight news, missions & orbital discoveries
              </Text>
            </View>

            {registrationMessage ? (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: theme.colors.successSoft,
                    borderRadius: theme.radii.md,
                    padding: theme.spacing.md,
                    marginBottom: theme.spacing.md,
                  },
                ]}>
                <Icon
                  name="check-circle"
                  size={18}
                  color={theme.colors.success}
                />
                <Text
                  style={[
                    theme.typography.bodySmall,
                    styles.bannerText,
                    {
                      color: theme.colors.success,
                      marginLeft: theme.spacing.sm,
                    },
                  ]}>
                  {registrationMessage}
                </Text>
              </View>
            ) : null}

            {error ? (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: theme.colors.dangerSoft,
                    borderRadius: theme.radii.md,
                    padding: theme.spacing.md,
                    marginBottom: theme.spacing.md,
                  },
                ]}>
                <Icon
                  name="alert-circle"
                  size={18}
                  color={theme.colors.danger}
                />
                <Text
                  style={[
                    theme.typography.bodySmall,
                    styles.bannerText,
                    {
                      color: theme.colors.danger,
                      marginLeft: theme.spacing.sm,
                    },
                  ]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <Controller
              control={control}
              name="username"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  testID="login-username-input"
                  label="Username"
                  placeholder="Enter username (e.g. emilys)"
                  iconName="user"
                  value={value}
                  onChangeText={text => {
                    if (error) {
                      dispatch(clearAuthError());
                    }
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  error={errors.username?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  testID="login-password-input"
                  label="Password"
                  placeholder="Enter your password"
                  iconName="lock"
                  value={value}
                  onChangeText={text => {
                    if (error) {
                      dispatch(clearAuthError());
                    }
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  secureTextEntry
                  error={errors.password?.message}
                />
              )}
            />

            <TouchableOpacity
              testID="login-submit-button"
              accessibilityRole="button"
              disabled={authLoading}
              onPress={() => {
                handleSubmit(onSubmit)();
              }}
              style={[
                styles.primaryButton,
                authLoading && styles.disabledButton,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.radii.md,
                  minHeight: theme.minTouchTarget,
                  marginTop: theme.spacing.sm,
                },
              ]}>
              {authLoading ? (
                <ActivityIndicator color={theme.colors.onPrimary} />
              ) : (
                <>
                  <Icon
                    name="log-in"
                    size={18}
                    color={theme.colors.onPrimary}
                  />
                  <Text
                    style={[
                      theme.typography.label,
                      {
                        color: theme.colors.onPrimary,
                        marginLeft: theme.spacing.sm,
                      },
                    ]}>
                    Sign In
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              onPress={handleFillDemo}
              style={[
                styles.demoButton,
                {
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surfaceElevated,
                  borderRadius: theme.radii.md,
                  minHeight: theme.minTouchTarget,
                  marginTop: theme.spacing.md,
                },
              ]}>
              <Icon name="zap" size={16} color={theme.colors.primary} />
              <Text
                style={[
                  theme.typography.bodySmall,
                  styles.demoButtonText,
                  {
                    color: theme.colors.textPrimary,
                    marginLeft: theme.spacing.sm,
                  },
                ]}>
                Use Demo Account (emilys)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="go-to-register-button"
              accessibilityRole="button"
              onPress={() => navigation.navigate('Register')}
              style={[
                styles.linkButton,
                {
                  minHeight: theme.minTouchTarget,
                  marginTop: theme.spacing.md,
                },
              ]}>
              <Text
                style={[
                  theme.typography.bodySmall,
                  {color: theme.colors.textSecondary},
                ]}>
                New to Orbit?{' '}
                <Text style={[styles.boldText, {color: theme.colors.primary}]}>
                  Create an account
                </Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    borderWidth: 1,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerText: {
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  linkButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.75,
  },
  demoButtonText: {
    fontWeight: '600',
  },
  boldText: {
    fontWeight: '700',
  },
});
