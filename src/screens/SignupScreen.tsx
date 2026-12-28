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
import { RootStackParamList, UserRole } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { FormInputField } from '../components/FormInputField';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export const SignupScreen: React.FC<Props> = ({ navigation, route }) => {
  const { userProfile, updateUserProfile } = useVolunteer();
  const [role, setRole] = useState<UserRole>(
    route.params?.preselectedRole ?? userProfile.role
  );
  const [fullName, setFullName] = useState(userProfile.fullName);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);
  const [password, setPassword] = useState('Volunteer@2026');
  const [confirmPassword, setConfirmPassword] = useState('Volunteer@2026');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateSignup = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) {
      nextErrors.fullName = 'Full name or organization name is required.';
    }
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!phone.trim() || phone.trim().length < 9) {
      nextErrors.phone = 'Please enter a valid Sri Lankan contact number.';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!agreedTerms) {
      Alert.alert(
        'Community Guidelines',
        'Please agree to the Community Safety Guidelines & Terms to continue.'
      );
      nextErrors.terms = 'Please accept the community guidelines.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = () => {
    if (!validateSignup()) return;
    setIsSubmitting(true);

    setTimeout(() => {
      updateUserProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
      });
      setIsSubmitting(false);
      navigation.navigate('ProfileSetup');
    }, 350);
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
            title="Create Account"
            subtitle="Join as an individual volunteer or verified NGO."
            backLabel="Back"
            onBack={() => navigation.navigate('Welcome')}
          />

          {/* iOS Segmented Control for Role */}
          <View style={styles.segmentedBar}>
            {(['Volunteer', 'Organization'] as UserRole[]).map((itemRole) => {
              const isSelected = role === itemRole;
              return (
                <TouchableOpacity
                  key={itemRole}
                  activeOpacity={0.85}
                  onPress={() => setRole(itemRole)}
                  style={[
                    styles.segmentButton,
                    isSelected && styles.segmentButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      isSelected && styles.segmentTextActive,
                    ]}
                  >
                    {itemRole === 'Volunteer'
                      ? 'Volunteer'
                      : 'Organization / NGO'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Registration Form Card */}
          <View style={styles.formCard}>
            <FormInputField
              testID="signup-name-input"
              label={role === 'Volunteer' ? 'Full Name' : 'Organization Name'}
              value={fullName}
              onChangeText={setFullName}
              placeholder="K. M. G. S. Dilshan"
              iconName="person-outline"
              autoCapitalize="words"
              error={errors.fullName}
            />

            <FormInputField
              testID="signup-email-input"
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="s26000865@ousl.lk"
              keyboardType="email-address"
              iconName="mail-outline"
              error={errors.email}
            />

            <FormInputField
              label="Mobile Number"
              value={phone}
              onChangeText={setPhone}
              placeholder="+94 77 458 9210"
              keyboardType="phone-pad"
              iconName="call-outline"
              error={errors.phone}
            />

            <FormInputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 6 characters"
              secureTextEntry
              iconName="lock-closed-outline"
              error={errors.password}
            />

            <FormInputField
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Re-enter password"
              secureTextEntry
              iconName="shield-checkmark-outline"
              error={errors.confirmPassword}
            />
          </View>

          <View style={styles.termsRow}>
            <Switch
              value={agreedTerms}
              onValueChange={setAgreedTerms}
              trackColor={{ false: COLORS.borderDefault, true: COLORS.brand }}
              thumbColor={COLORS.bgSurface}
            />
            <Text style={styles.termsText}>
              Agree to Community Safety Guidelines & Terms
            </Text>
          </View>
          {errors.terms ? (
            <Text style={styles.termsError}>{errors.terms}</Text>
          ) : null}

          <AppButton
            testID="signup-submit-button"
            title="Create Account"
            onPress={handleRegister}
            loading={isSubmitting}
            iconName="person-add-outline"
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>Already registered? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Sign In</Text>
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
    paddingBottom: 32,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  segmentedBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSubtle,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginBottom: 14,
  },
  segmentButton: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentButtonActive: {
    backgroundColor: COLORS.bgSurface,
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 18,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.brandDark,
    fontWeight: '600',
  },
  termsError: {
    fontSize: 12,
    color: COLORS.urgent,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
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
