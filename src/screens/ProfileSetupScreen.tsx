import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { SKILL_OPTIONS } from '../data/mockVolunteerData';
import { FormInputField } from '../components/FormInputField';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileSetup'>;

const SCHEDULE_OPTIONS = ['Weekdays', 'Weekends', 'Evenings'];

export const ProfileSetupScreen: React.FC<Props> = ({ navigation }) => {
  const { userProfile, updateUserProfile } = useVolunteer();
  const [district, setDistrict] = useState(userProfile.district);
  const [skills, setSkills] = useState<string[]>(userProfile.skills);
  const [schedule, setSchedule] = useState(
    SCHEDULE_OPTIONS.includes(userProfile.preferredSchedule)
      ? userProfile.preferredSchedule
      : 'Weekends'
  );
  const [sosAlerts, setSosAlerts] = useState(userProfile.sosAlertsEnabled);
  const [bio, setBio] = useState(userProfile.bio);

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleUploadPhoto = () => {
    Alert.alert(
      'Upload Profile Photo',
      'Your verified avatar initials are ready. Camera & photo library selection works on iOS/Android Expo Go.',
      [{ text: 'OK' }]
    );
  };

  const handleComplete = () => {
    updateUserProfile({
      district: district.trim() || 'Colombo District, Sri Lanka',
      skills: skills.length > 0 ? skills : ['First Aid'],
      preferredSchedule: schedule,
      sosAlertsEnabled: sosAlerts,
      bio: bio.trim(),
    });
    navigation.navigate('Home', {
      userName: userProfile.fullName,
      userEmail: userProfile.email,
      userRole: userProfile.role,
      district: district.trim(),
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title="Profile Setup"
            subtitle="Personalize skill matching & availability alerts."
            backLabel="Back"
            onBack={() =>
              navigation.canGoBack()
                ? navigation.goBack()
                : navigation.navigate('Signup')
            }
          />

          {/* Avatar Upload Card */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleUploadPhoto}
            style={styles.avatarCard}
          >
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{userProfile.initials}</Text>
            </View>
            <View style={styles.avatarCopy}>
              <Text style={styles.avatarTitle}>Upload Profile Photo</Text>
              <Text style={styles.avatarSub}>
                Helps coordinators verify you at check-in
              </Text>
            </View>
            <Ionicons
              name="camera-outline"
              size={22}
              color={COLORS.brand}
            />
          </TouchableOpacity>

          {/* District Field */}
          <FormInputField
            label="District / Home Base"
            value={district}
            onChangeText={setDistrict}
            placeholder="Colombo District, Sri Lanka"
            iconName="location-outline"
            autoCapitalize="words"
          />

          {/* Skills Selector */}
          <Text style={styles.sectionLabel}>Select Your Skills & Causes</Text>
          <View style={styles.chipsWrap}>
            {SKILL_OPTIONS.map((skill) => {
              const active = skills.includes(skill);
              return (
                <TouchableOpacity
                  key={skill}
                  activeOpacity={0.8}
                  onPress={() => toggleSkill(skill)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Ionicons
                    name={active ? 'checkmark-circle' : 'add-circle-outline'}
                    size={15}
                    color={active ? COLORS.textInverse : COLORS.textMuted}
                  />
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {skill}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Availability & SOS Card */}
          <View style={styles.prefCard}>
            <Text style={styles.prefLabel}>Weekly Availability</Text>
            <View style={styles.segmented}>
              {SCHEDULE_OPTIONS.map((opt) => {
                const selected = schedule === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    activeOpacity={0.85}
                    onPress={() => setSchedule(opt)}
                    style={[
                      styles.segmentItem,
                      selected && styles.segmentItemActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        selected && styles.segmentTextActive,
                      ]}
                    >
                      {opt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View style={styles.switchCopy}>
                <Text style={styles.switchTitle}>
                  Emergency Community SOS Alerts
                </Text>
                <Text style={styles.switchSub}>
                  Priority push notifications for urgent local needs
                </Text>
              </View>
              <Switch
                value={sosAlerts}
                onValueChange={setSosAlerts}
                trackColor={{ false: COLORS.borderDefault, true: COLORS.success }}
                thumbColor={COLORS.bgSurface}
              />
            </View>

            <View style={styles.divider} />

            <Text style={styles.prefLabel}>Short Bio</Text>
            <TextInput
              style={styles.bioInput}
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholder="Tell NGOs about your volunteering experience..."
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>
        </ScrollView>

        <View style={styles.bottomDock}>
          <AppButton
            testID="profile-setup-complete-btn"
            title="Complete Profile & Enter App"
            onPress={handleComplete}
            iconName="checkmark-circle-outline"
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgGrouped,
  },
  container: {
    flex: 1,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 100,
  },
  avatarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  avatarCircle: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.brand,
  },
  avatarCopy: {
    flex: 1,
  },
  avatarTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.brand,
  },
  avatarSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  chipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: COLORS.textInverse,
  },
  prefCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    ...SHADOWS.card,
  },
  prefLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSubtle,
    borderRadius: RADIUS.sm,
    padding: 3,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
  },
  segmentItemActive: {
    backgroundColor: COLORS.bgSurface,
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchCopy: {
    flex: 1,
    marginRight: 10,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  switchSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  bioInput: {
    minHeight: 74,
    backgroundColor: COLORS.bgGrouped,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    padding: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  bottomDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: COLORS.bgGrouped,
  },
});
