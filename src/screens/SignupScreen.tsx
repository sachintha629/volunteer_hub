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
import { RootStackParamList, UserRole } from '../types/navigation';
import { DEFAULT_USER_PROFILE, SKILL_OPTIONS } from '../data/mockVolunteerData';
import { FormInputField } from '../components/FormInputField';
import { AppButton } from '../components/AppButton';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export const SignupScreen: React.FC<Props> = ({ navigation, route }) => {
  const [role, setRole] = useState<UserRole>(
    route.params?.preselectedRole ?? 'Volunteer'
  );
  const [fullName, setFullName] = useState(DEFAULT_USER_PROFILE.fullName);
  const [email, setEmail] = useState(DEFAULT_USER_PROFILE.email);
  const [phone, setPhone] = useState('+94 77 458 9210');
  const [district, setDistrict] = useState('Colombo District, Sri Lanka');
  const [password, setPassword] = useState('Volunteer@2026');
  const [confirmPassword, setConfirmPassword] = useState('Volunteer@2026');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'First Aid',
    'IT & Coding',
    'Youth Tutoring',
  ]);
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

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
      setIsSubmitting(false);
      navigation.navigate('Home', {
        userName: fullName.trim(),
        userEmail: email.trim(),
        userRole: role,
        district: district.trim(),
      });
    }, 450);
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
          {/* Back Navigation */}
          <TouchableOpacity
            testID="signup-back-to-login"
            onPress={() => navigation.navigate('Login')}
            style={styles.backNav}
          >
            <Ionicons name="chevron-back" size={20} color={COLORS.brand} />
            <Text style={styles.backText}>Back to Sign In</Text>
          </TouchableOpacity>

          <Text style={styles.screenTitle}>Create Account</Text>
          <Text style={styles.screenSubtitle}>
            Join VolunteerHub as an individual volunteer or verified NGO.
          </Text>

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

          {/* Registration Input Fields Card */}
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
              placeholder="+94 77 123 4567"
              keyboardType="phone-pad"
              iconName="call-outline"
              error={errors.phone}
            />

            <FormInputField
              label="District / Home Base"
              value={district}
              onChangeText={setDistrict}
              placeholder="Colombo District, Sri Lanka"
              iconName="location-outline"
              autoCapitalize="words"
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

          {/* Interactive Skill Tags Selector */}
          <View style={styles.skillsCard}>
            <Text style={styles.sectionLabel}>
              Select Your Skills & Community Causes
            </Text>
            <View style={styles.chipsWrap}>
              {SKILL_OPTIONS.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <TouchableOpacity
                    key={skill}
                    activeOpacity={0.8}
                    onPress={() => toggleSkill(skill)}
                    style={[styles.skillChip, active && styles.skillChipActive]}
                  >
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'add-circle-outline'}
                      size={15}
                      color={active ? COLORS.textInverse : COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.skillChipText,
                        active && styles.skillChipTextActive,
                      ]}
                    >
                      {skill}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Terms Switch */}
          <View style={styles.termsRow}>
            <Switch
              value={agreedTerms}
              onValueChange={setAgreedTerms}
              trackColor={{ false: COLORS.borderDefault, true: COLORS.brand }}
              thumbColor={COLORS.bgSurface}
            />
            <Text style={styles.termsText}>
              I agree to the Community Safety Guidelines & Privacy Policy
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
    paddingTop: 10,
    paddingBottom: 32,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  backNav: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.brand,
    marginLeft: 2,
  },
  screenTitle: {
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.6,
  },
  screenSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 14,
    lineHeight: 20,
  },
  segmentedBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSubtle,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginBottom: 16,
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
  skillsCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 10,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgGrouped,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  skillChipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  skillChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  skillChipTextActive: {
    color: COLORS.textInverse,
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
