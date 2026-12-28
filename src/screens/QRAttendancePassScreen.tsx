import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { VectorQRCode } from '../components/VectorQRCode';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'QRAttendancePass'>;

export const QRAttendancePassScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { getOpportunityById, userProfile, chatThreads } = useVolunteer();
  const opp = getOpportunityById(route.params?.opportunityId);
  const linkedThread =
    chatThreads.find((t) => t.linkedOpportunityId === opp.id) || chatThreads[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title="QR Check-In Pass"
            backLabel="My Schedule"
            onBack={() =>
              navigation.canGoBack()
                ? navigation.goBack()
                : navigation.navigate('MyActivities')
            }
          />

          {/* Apple Wallet-Style Shift Pass */}
          <View style={styles.passCard}>
            <View style={styles.passHeader}>
              <Text style={styles.passEyebrow}>
                VOLUNTEERHUB • VERIFIED SHIFT PASS
              </Text>
              <Text style={styles.passTitle}>{opp.title}</Text>
              <Text style={styles.passSub}>
                {opp.dateLabel} • {opp.meetingPoint || opp.location}
              </Text>
            </View>

            <View style={styles.qrFrame}>
              <VectorQRCode size={172} />
              <Text style={styles.passId}>PASS ID: VH-2026-S865</Text>
            </View>

            <View style={styles.passFooter}>
              <Text style={styles.volunteerLine}>
                Volunteer: {userProfile.fullName} • Credit: {opp.creditHours}.0
                Hours
              </Text>
              <View style={styles.statusPill}>
                <Text style={styles.statusText}>
                  Approved • Ready for Gate Scan
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomDock}>
          <AppButton
            title="Done — Back to My Schedule"
            onPress={() => navigation.navigate('MyActivities')}
            style={styles.btnSpace}
          />
          <AppButton
            title="Message Event Coordinator"
            variant="secondary"
            iconName="chatbubble-outline"
            onPress={() =>
              navigation.navigate('ChatConversation', {
                threadId: linkedThread.id,
              })
            }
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
    paddingBottom: 150,
  },
  passCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: 22,
    ...SHADOWS.floating,
  },
  passHeader: {
    width: '100%',
    backgroundColor: COLORS.brand,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 20,
  },
  passEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  passTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textInverse,
    marginBottom: 4,
  },
  passSub: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
  },
  qrFrame: {
    backgroundColor: COLORS.bgGrouped,
    borderRadius: RADIUS.md,
    padding: 14,
    alignItems: 'center',
    marginBottom: 18,
  },
  passId: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  passFooter: {
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  volunteerLine: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 10,
  },
  statusPill: {
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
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
  btnSpace: {
    marginBottom: 10,
  },
});
