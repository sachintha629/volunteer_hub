import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import {
  OpportunityCategory,
  RootStackParamList,
  VolunteerOpportunity,
} from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { FormInputField } from '../components/FormInputField';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { resolveSriLankaCoordinates } from '../utils/geo';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'PostHelpRequest'>;

const POST_CATEGORIES: Exclude<OpportunityCategory, 'All'>[] = [
  'Healthcare',
  'Disaster Relief',
  'Elder Care',
  'Environment',
  'Education',
];

export const PostHelpRequestScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { addOpportunity, userProfile } = useVolunteer();
  const [postMode, setPostMode] = useState<'request' | 'event'>(
    route.params?.initialMode ?? 'request'
  );
  const [title, setTitle] = useState('Elderly Prescription & Grocery Delivery');
  const [category, setCategory] =
    useState<Exclude<OpportunityCategory, 'All'>>('Healthcare');
  const [dateWindow, setDateWindow] = useState(
    '16 Dec 2026 • 09:00 AM - 01:00 PM'
  );
  const [location, setLocation] = useState('Colombo 08 (Borella)');
  const [volunteersNeeded, setVolunteersNeeded] = useState('5');
  const [isUrgent, setIsUrgent] = useState(true);
  const [notes, setNotes] = useState(
    'Delivering essential prescriptions from National Hospital pharmacy to 12 senior households.'
  );
  const [photoAttached, setPhotoAttached] = useState(false);

  const handlePublish = () => {
    if (!title.trim()) {
      Alert.alert('Missing Title', 'Please enter a request or event title.');
      return;
    }

    const resolvedLoc = location.trim() || 'Colombo District';
    const gps = resolveSriLankaCoordinates(resolvedLoc);

    const created: VolunteerOpportunity = {
      id: `opp-${Date.now()}`,
      title: title.trim(),
      subtitle:
        postMode === 'request'
          ? 'Community Help Request'
          : 'Verified Volunteer Event',
      organizer: userProfile.fullName,
      category,
      dateLabel: dateWindow.split('•')[0]?.trim() || 'Upcoming',
      fullDateLabel: dateWindow.trim(),
      location: resolvedLoc,
      meetingPoint: resolvedLoc,
      distanceLabel: '1.2 km away',
      joinedCount: 1,
      totalSlots: Math.max(2, parseInt(volunteersNeeded, 10) || 5),
      creditHours: 3,
      isUrgent,
      isJoined: true,
      isHostedByUser: true,
      roleLabel: 'Community Host',
      skillsNeeded: [category, 'Teamwork'],
      description: notes.trim() || 'Community support initiative.',
      coordinates: {
        latitude: gps.latitude,
        longitude: gps.longitude,
        color: isUrgent ? '#FF3B30' : '#0D9488',
      },
      mapCoords: { xPercent: 48, yPercent: 52, color: isUrgent ? '#FF3B30' : '#0D9488' },
    };

    addOpportunity(created);
    Alert.alert(
      'Published Successfully',
      `"${created.title}" is now live in the Colombo community feed and added to My Schedule.`,
      [
        {
          text: 'View My Schedule',
          onPress: () =>
            navigation.navigate('MyActivities', { initialTab: 'Hosted' }),
        },
      ]
    );
    navigation.navigate('MyActivities', { initialTab: 'Hosted' });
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
            title="Post Request"
            subtitle="Request community support or publish an NGO event."
            backLabel="Back"
            onBack={() =>
              navigation.canGoBack()
                ? navigation.goBack()
                : navigation.navigate('Home')
            }
          />

          {/* Segmented Toggle */}
          <View style={styles.segmented}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setPostMode('request')}
              style={[
                styles.segmentBtn,
                postMode === 'request' && styles.segmentBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  postMode === 'request' && styles.segmentTextActive,
                ]}
              >
                Help Request
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setPostMode('event')}
              style={[
                styles.segmentBtn,
                postMode === 'event' && styles.segmentBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  postMode === 'event' && styles.segmentTextActive,
                ]}
              >
                Volunteer Event
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formCard}>
            <FormInputField
              label={
                postMode === 'request' ? 'Request Title' : 'Event Title'
              }
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Flood Ration Packing"
              iconName="megaphone-outline"
              autoCapitalize="words"
            />

            <Text style={styles.fieldLabel}>Support Category</Text>
            <View style={styles.catWrap}>
              {POST_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    activeOpacity={0.8}
                    onPress={() => setCategory(cat)}
                    style={[styles.catChip, active && styles.catChipActive]}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        active && styles.catChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <FormInputField
              label="Date & Time Window"
              value={dateWindow}
              onChangeText={setDateWindow}
              placeholder="16 Dec 2026 • 09:00 AM - 01:00 PM"
              iconName="calendar-outline"
            />

            <View style={styles.twoCol}>
              <View style={styles.colWide}>
                <FormInputField
                  label="Location"
                  value={location}
                  onChangeText={setLocation}
                  placeholder="Colombo 08"
                  iconName="location-outline"
                  autoCapitalize="words"
                />
              </View>
              <View style={styles.colNarrow}>
                <FormInputField
                  label="Volunteers"
                  value={volunteersNeeded}
                  onChangeText={setVolunteersNeeded}
                  placeholder="5"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Urgency & Notes Card */}
          <View style={styles.urgentCard}>
            <View style={styles.switchRow}>
              <Text style={styles.urgentTitle}>Mark as Urgent Community SOS</Text>
              <Switch
                value={isUrgent}
                onValueChange={setIsUrgent}
                trackColor={{ false: COLORS.borderDefault, true: COLORS.urgent }}
                thumbColor={COLORS.bgSurface}
              />
            </View>

            <TextInput
              style={styles.notesInput}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholder="Describe tasks, safety instructions, and items needed..."
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          <AppButton
            title={
              photoAttached
                ? 'Cover Photo Attached ✓'
                : 'Attach Cover Photo / Document'
            }
            variant="secondary"
            iconName={photoAttached ? 'checkmark-circle' : 'image-outline'}
            onPress={() => setPhotoAttached((prev) => !prev)}
            style={styles.attachBtn}
          />
        </ScrollView>

        <View style={styles.bottomDock}>
          <AppButton
            testID="post-publish-btn"
            title="Publish Community Request"
            iconName="paper-plane-outline"
            onPress={handlePublish}
          />
        </View>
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
    paddingBottom: 100,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSubtle,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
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
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  catWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgGrouped,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  catChipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  catChipTextActive: {
    color: COLORS.textInverse,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  colWide: {
    flex: 2,
  },
  colNarrow: {
    flex: 1,
  },
  urgentCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  urgentTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.urgent,
    flex: 1,
    marginRight: 8,
  },
  notesInput: {
    minHeight: 74,
    backgroundColor: COLORS.bgGrouped,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    padding: 12,
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  attachBtn: {
    marginBottom: 8,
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
