import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { CALENDAR_WEEK_DAYS } from '../data/mockVolunteerData';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { ScreenHeader } from '../components/ScreenHeader';
import { AppButton } from '../components/AppButton';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'MyActivities'>;

type ActivityTab = 'Upcoming' | 'Completed' | 'Hosted';

export const MyActivitiesScreen: React.FC<Props> = ({ navigation, route }) => {
  const { opportunities, toggleJoinOpportunity, checkedInMap } = useVolunteer();
  const [activeTab, setActiveTab] = useState<ActivityTab>(
    route.params?.initialTab ?? 'Upcoming'
  );
  const [selectedDay, setSelectedDay] = useState('14');

  const upcomingItems = opportunities.filter((o) => o.isJoined);
  const hostedItems = opportunities.filter((o) => o.isHostedByUser);

  const completedHistory = [
    {
      id: 'done-1',
      title: 'Dehiwala Coastal Tree Planting',
      date: '02 Dec 2026 • 4.0 Verified Hours',
      org: 'Green Earth Sri Lanka',
    },
    {
      id: 'done-2',
      title: 'Blood Donation Camp Logistics',
      date: '24 Nov 2026 • 6.0 Verified Hours',
      org: 'Red Cross Colombo',
    },
    {
      id: 'done-3',
      title: 'Rural School Laptop Setup Drive',
      date: '15 Nov 2026 • 5.0 Verified Hours',
      org: 'STEM Bridge LK',
    },
  ];

  const handleCancelShift = (id: string, title: string) => {
    Alert.alert(
      'Cancel Registration',
      `Are you sure you want to withdraw from "${title}"?`,
      [
        { text: 'Keep Shift', style: 'cancel' },
        {
          text: 'Cancel Shift',
          style: 'destructive',
          onPress: () => toggleJoinOpportunity(id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader title="My Schedule" />

          {/* Segmented Tabs */}
          <View style={styles.segmented}>
            {(
              [
                ['Upcoming', `Upcoming (${upcomingItems.length})`],
                ['Completed', 'Completed (12)'],
                ['Hosted', `Hosted (${hostedItems.length})`],
              ] as Array<[ActivityTab, string]>
            ).map(([key, label]) => {
              const selected = activeTab === key;
              return (
                <TouchableOpacity
                  key={key}
                  activeOpacity={0.85}
                  onPress={() => setActiveTab(key)}
                  style={[
                    styles.segmentBtn,
                    selected && styles.segmentBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      selected && styles.segmentTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* December 2026 Interactive Calendar Strip */}
          <View style={styles.calCard}>
            <Text style={styles.calMonth}>December 2026</Text>
            <View style={styles.daysRow}>
              {CALENDAR_WEEK_DAYS.map((day) => {
                const isActive = selectedDay === day.dayNum;
                return (
                  <TouchableOpacity
                    key={day.dayNum}
                    activeOpacity={0.8}
                    onPress={() => setSelectedDay(day.dayNum)}
                    style={[
                      styles.dayTile,
                      day.hasShift && styles.dayTileShift,
                      isActive && styles.dayTileActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayName,
                        (isActive || day.hasShift) && styles.dayTextInverse,
                      ]}
                    >
                      {day.dayName}
                    </Text>
                    <Text
                      style={[
                        styles.dayNum,
                        (isActive || day.hasShift) && styles.dayTextInverse,
                      ]}
                    >
                      {day.dayNum}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {activeTab === 'Upcoming' ? (
            <>
              <Text style={styles.sectionTitle}>
                Confirmed Volunteer Shifts
              </Text>
              {upcomingItems.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>No upcoming shifts yet</Text>
                  <AppButton
                    title="Explore Opportunities"
                    onPress={() => navigation.navigate('Explore')}
                    style={{ marginTop: 12 }}
                  />
                </View>
              ) : (
                upcomingItems.map((shift) => (
                  <View key={shift.id} style={styles.shiftCard}>
                    <Text style={styles.shiftTitle}>{shift.title}</Text>
                    <Text style={styles.shiftMeta}>
                      {shift.fullDateLabel || shift.dateLabel}
                    </Text>
                    <Text style={styles.shiftStatus}>
                      {checkedInMap[shift.id]
                        ? `✓ Checked In at ${checkedInMap[shift.id]}`
                        : shift.roleLabel || 'Approved • Gate Check-In'}
                    </Text>

                    <View style={styles.shiftActions}>
                      <TouchableOpacity
                        activeOpacity={0.82}
                        onPress={() =>
                          navigation.navigate('QRAttendancePass', {
                            opportunityId: shift.id,
                          })
                        }
                        style={styles.qrPill}
                      >
                        <Ionicons
                          name="qr-code-outline"
                          size={14}
                          color={COLORS.brand}
                        />
                        <Text style={styles.qrPillText}>
                          Open QR Attendance Pass
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => handleCancelShift(shift.id, shift.title)}
                        style={styles.cancelPill}
                      >
                        <Text style={styles.cancelText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </>
          ) : null}

          {activeTab === 'Completed' ? (
            <>
              <Text style={styles.sectionTitle}>Completed Impact History</Text>
              {completedHistory.map((item) => (
                <View key={item.id} style={styles.shiftCard}>
                  <Text style={styles.shiftTitle}>{item.title}</Text>
                  <Text style={styles.shiftMeta}>{item.date}</Text>
                  <Text style={styles.shiftStatus}>
                    Verified by {item.org}
                  </Text>
                </View>
              ))}
              <AppButton
                title="View Verified Certificate (PDF)"
                iconName="ribbon-outline"
                onPress={() => navigation.navigate('VerifiedCertificate')}
                style={{ marginTop: 4 }}
              />
            </>
          ) : null}

          {activeTab === 'Hosted' ? (
            <>
              <Text style={styles.sectionTitle}>Your Hosted Requests</Text>
              {hostedItems.map((shift) => (
                <View key={shift.id} style={styles.shiftCard}>
                  <Text style={styles.shiftTitle}>{shift.title}</Text>
                  <Text style={styles.shiftMeta}>
                    {shift.dateLabel} • {shift.location}
                  </Text>
                  <Text style={styles.shiftStatus}>
                    {shift.joinedCount}/{shift.totalSlots} Volunteers Signed Up
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.82}
                    onPress={() =>
                      navigation.navigate('OpportunityDetails', {
                        opportunityId: shift.id,
                      })
                    }
                    style={[styles.qrPill, { alignSelf: 'flex-start' }]}
                  >
                    <Text style={styles.qrPillText}>Manage Request →</Text>
                  </TouchableOpacity>
                </View>
              ))}
              <AppButton
                title="+ Post New Help Request"
                iconName="add-circle-outline"
                onPress={() =>
                  navigation.navigate('PostHelpRequest', {
                    initialMode: 'request',
                  })
                }
                style={{ marginTop: 4 }}
              />
            </>
          ) : null}
        </ScrollView>

        <FloatingTabBar activeTab="Activity" />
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
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 104,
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
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.bgSurface,
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  calCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 15,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  calMonth: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayTile: {
    flex: 1,
    backgroundColor: COLORS.bgGrouped,
    borderRadius: RADIUS.sm,
    paddingVertical: 9,
    alignItems: 'center',
  },
  dayTileShift: {
    backgroundColor: COLORS.brand,
  },
  dayTileActive: {
    backgroundColor: COLORS.brandDark,
  },
  dayName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayNum: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  dayTextInverse: {
    color: COLORS.textInverse,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
    letterSpacing: -0.3,
  },
  shiftCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.card,
  },
  shiftTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  shiftMeta: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  shiftStatus: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: 12,
  },
  shiftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  qrPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.brandSoft,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  qrPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  cancelPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.urgentSoft,
  },
  cancelText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.urgent,
  },
  emptyCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
