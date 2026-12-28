import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
  KeyboardAvoidingView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { FormInputField } from '../components/FormInputField';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { userProfile, updateUserProfile } = useVolunteer();
  const [email, setEmail] = useState(userProfile.email);
  const [password, setPassword] = useState('Volunteer@2026');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validateForm = (): boolean => {
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    setStatusMessage(null);

    setTimeout(() => {
      updateUserProfile({ email: email.trim() });
      setIsSubmitting(false);
      navigation.navigate('Home', {
        userName: userProfile.fullName,
        userEmail: email.trim(),
        userRole: userProfile.role,
        district: userProfile.district,
      });
    }, 350);
  };

  const handleForgotPassword = () => {
    const msg = `A password reset link has been sent to ${email || userProfile.email}.`;
    setStatusMessage(msg);
    Alert.alert('Password Reset Sent', msg, [{ text: 'OK' }]);
  };

  const handleSocialLogin = (provider: string) => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      navigation.navigate('Home', {
        userName: userProfile.fullName,
        userEmail: userProfile.email,
        userRole: userProfile.role,
        district: `${userProfile.district} (${provider})`,
      });
    }, 300);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title="Welcome Back"
            subtitle="Sign in to manage your volunteer shifts and community impact."
            backLabel="Back"
            onBack={() => navigation.navigate('Welcome')}
          />

          {statusMessage ? (
            <View style={styles.infoBanner}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.brand} />
              <Text style={styles.infoBannerText}>{statusMessage}</Text>
            </View>
          ) : null}

          <View style={styles.formCard}>
            <FormInputField
              testID="login-email-input"
              label="Email Address"
              value={email}
              onChangeText={(val) => {
                setEmail(val);
                if (errors.email) setErrors((e) => ({ ...e, email: undefined }));
              }}
              placeholder="s26000865@ousl.lk"
              keyboardType="email-address"
              iconName="mail-outline"
              error={errors.email}
            />

            <FormInputField
              testID="login-password-input"
              label="Password"
              value={password}
              onChangeText={(val) => {
                setPassword(val);
                if (errors.password)
                  setErrors((e) => ({ ...e, password: undefined }));
              }}
              placeholder="Enter your password"
              secureTextEntry
              iconName="lock-closed-outline"
              error={errors.password}
            />

            <View style={styles.optionsRow}>
              <View style={styles.rememberRow}>
                <Switch
                  value={keepSignedIn}
                  onValueChange={setKeepSignedIn}
                  trackColor={{ false: COLORS.borderDefault, true: COLORS.brand }}
                  thumbColor={COLORS.bgSurface}
                />
                <Text style={styles.rememberText}>Keep me signed in</Text>
              </View>

              <TouchableOpacity onPress={handleForgotPassword}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
          </View>

          <AppButton
            testID="login-submit-button"
            title="Sign In"
            onPress={handleLogin}
            loading={isSubmitting}
            iconName="log-in-outline"
            style={styles.primaryBtn}
          />

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
            <View style={styles.dividerLine} />
          </View>

          <AppButton
            title="Sign in with Apple ID"
            variant="secondary"
            iconName="logo-apple"
            onPress={() => handleSocialLogin('Apple ID')}
            style={styles.socialBtn}
          />

          <AppButton
            title="Continue with Google"
            variant="secondary"
            iconName="logo-google"
            onPress={() => handleSocialLogin('Google')}
            style={styles.socialBtn}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>New to VolunteerHub? </Text>
            <TouchableOpacity
              testID="go-to-signup-button"
              onPress={() => navigation.navigate('Signup')}
            >
              <Text style={styles.footerLink}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgGrouped,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 30,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1,
    borderColor: COLORS.brandTint,
    borderRadius: RADIUS.sm,
    padding: 12,
    marginBottom: 14,
    gap: 8,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.brandDark,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 18,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rememberText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.iosBlue,
  },
  primaryBtn: {
    marginBottom: 16,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.borderDefault,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginHorizontal: 12,
    letterSpacing: 0.4,
  },
  socialBtn: {
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  footerPrompt: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.brand,
  },
});
