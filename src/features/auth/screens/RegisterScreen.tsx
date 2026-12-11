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
import {clearAuthError, registerThunk} from '../authSlice';
import {registerSchema, type RegisterFormValues} from '../validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({navigation}: Props) {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const {registerLoading, error} = useAppSelector(state => state.auth);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const created = await dispatch(
        registerThunk({
          firstName: values.firstName,
          lastName: values.lastName,
          username: values.username,
          email: values.email,
          password: values.password,
        }),
      ).unwrap();

      navigation.navigate('Login', {prefilledUsername: created.username});
    } catch {
      // Error is handled via authSlice state
    }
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
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              style={[
                styles.backRow,
                {
                  minHeight: theme.minTouchTarget,
                  marginBottom: theme.spacing.sm,
                },
              ]}>
              <Icon
                name="arrow-left"
                size={18}
                color={theme.colors.primary}
              />
              <Text
                style={[
                  theme.typography.label,
                  {color: theme.colors.primary, marginLeft: theme.spacing.xs},
                ]}>
                Back to Sign In
              </Text>
            </TouchableOpacity>

            <Text
              style={[
                theme.typography.h1,
                {color: theme.colors.textPrimary},
              ]}>
              Create Orbit Account
            </Text>
            <Text
              style={[
                theme.typography.bodySmall,
                {
                  color: theme.colors.textSecondary,
                  marginTop: theme.spacing.xs,
                  marginBottom: theme.spacing.lg,
                },
              ]}>
              Register via DummyJSON and return to sign in.
            </Text>

            {error ? (
              <View
                style={[
                  styles.errorBanner,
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
                    styles.errorText,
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
              name="firstName"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  label="First Name"
                  placeholder="Ada"
                  iconName="user"
                  autoCapitalize="words"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.firstName?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="lastName"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  label="Last Name"
                  placeholder="Lovelace"
                  iconName="user"
                  autoCapitalize="words"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.lastName?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="username"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  label="Username"
                  placeholder="adalovelace"
                  iconName="at-sign"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.username?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  label="Email"
                  placeholder="ada@orbit.space"
                  iconName="mail"
                  keyboardType="email-address"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  label="Password"
                  placeholder="At least 6 chars with a number"
                  iconName="lock"
                  secureTextEntry
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({field: {onChange, onBlur, value}}) => (
                <FormTextInput
                  label="Confirm Password"
                  placeholder="Re-enter password"
                  iconName="lock"
                  secureTextEntry
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.confirmPassword?.message}
                />
              )}
            />

            <TouchableOpacity
              testID="register-submit-button"
              accessibilityRole="button"
              disabled={registerLoading}
              onPress={() => {
                handleSubmit(onSubmit)();
              }}
              style={[
                styles.primaryButton,
                registerLoading && styles.disabledButton,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.radii.md,
                  minHeight: theme.minTouchTarget,
                  marginTop: theme.spacing.sm,
                },
              ]}>
              {registerLoading ? (
                <ActivityIndicator color={theme.colors.onPrimary} />
              ) : (
                <>
                  <Icon
                    name="user-plus"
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
                    Create Account
                  </Text>
                </>
              )}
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
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  disabledButton: {
    opacity: 0.75,
  },
});
