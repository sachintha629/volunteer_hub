import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Share,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { VectorQRCode } from '../components/VectorQRCode';
import { QRScannerModal } from '../components/QRScannerModal';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  buildPassId,
  buildQRPassPayload,
  parseQRPassInput,
} from '../utils/qrPass';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'QRAttendancePass'>;

export const QRAttendancePassScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const {
    opportunities,
    getOpportunityById,
    userProfile,
    chatThreads,
    checkedInMap,
    checkInOpportunity,
  } = useVolunteer();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [showRawPayload, setShowRawPayload] = useState(false);

  const opp = getOpportunityById(route.params?.opportunityId);
  const checkedInAt = checkedInMap[opp.id];
  const isCheckedIn = Boolean(checkedInAt);

  const linkedThread =
    chatThreads.find((t) => t.linkedOpportunityId === opp.id) || chatThreads[0];

  const passId = useMemo(
    () => buildPassId(userProfile.studentId, opp.id),
    [userProfile.studentId, opp.id]
  );

  const qrPayload = useMemo(
    () =>
      buildQRPassPayload({
        passId,
        studentId: userProfile.studentId,
        opportunityId: opp.id,
        creditHours: opp.creditHours,
        isCheckedIn,
      }),
    [passId, userProfile.studentId, opp.id, opp.creditHours, isCheckedIn]
  );

  const handleSharePass = async () => {
    const shareText = `VolunteerHub QR Pass\nEvent: ${opp.title}\nVolunteer: ${userProfile.fullName} (${userProfile.studentId})\nPass ID: ${passId}\nCredit: ${opp.creditHours}.0 Hours\nQR Data: ${qrPayload}`;
    try {
      await Share.share({ message: shareText });
    } catch {
      Alert.alert('Pass Details', shareText);
    }
  };

  const handleScannedValue = (rawValue: string) => {
    const parsed = parseQRPassInput(
      rawValue,
      userProfile.studentId,
      opportunities
    );
    if (!parsed.valid) {
      return { valid: false, message: parsed.reason };
    }
    const { timestamp, opportunity } = checkInOpportunity(parsed.opportunity.id);
    return {
      valid: true,
      message: `Verified ${parsed.passId} — Checked into "${opportunity.title}" at ${timestamp}.`,
    };
  };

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
            onBack={() => navigation.navigate('MyActivities')}
            rightActionLabel="Share"
            onRightAction={handleSharePass}
          />

          {/* Apple Wallet-Style Scannable Shift Pass */}
          <View style={styles.passCard}>
            <View
              style={[
                styles.passHeader,
                isCheckedIn && { backgroundColor: COLORS.success },
              ]}
            >
              <Text style={styles.passEyebrow}>
                {isCheckedIn
                  ? 'VOLUNTEERHUB • CHECK-IN VERIFIED'
                  : 'VOLUNTEERHUB • VERIFIED SHIFT PASS'}
              </Text>
              <Text style={styles.passTitle}>{opp.title}</Text>
              <Text style={styles.passSub}>
                {opp.dateLabel} • {opp.meetingPoint || opp.location}
              </Text>
            </View>

            <View style={styles.qrFrame}>
              <VectorQRCode value={qrPayload} size={245} />
              <Text style={styles.passId}>PASS ID: {passId}</Text>
              <Text style={styles.scanHint}>
                Standards-compliant QR — scan with any phone camera
              </Text>
            </View>

            <View style={styles.passFooter}>
              <Text style={styles.volunteerLine}>
                Volunteer: {userProfile.fullName} • Credit: {opp.creditHours}.0
                Hours
              </Text>

              <View
                style={[
                  styles.statusPill,
                  isCheckedIn && styles.statusPillCheckedIn,
                ]}
              >
                <Ionicons
                  name={isCheckedIn ? 'checkmark-circle' : 'shield-checkmark'}
                  size={14}
                  color={COLORS.success}
                />
                <Text style={styles.statusText}>
                  {isCheckedIn
                    ? `Checked In • Verified at ${checkedInAt}`
                    : 'Approved • Ready for Gate Scan'}
                </Text>
              </View>

              <View style={styles.inlineActions}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.pillBtn}
                  onPress={() => setScannerOpen(true)}
                  testID="open-qr-scanner-btn"
                >
                  <Ionicons name="scan-outline" size={14} color={COLORS.brand} />
                  <Text style={styles.pillBtnText}>Scan / Verify Pass</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.pillBtn}
                  onPress={() => setShowRawPayload((prev) => !prev)}
                >
                  <Ionicons
                    name={showRawPayload ? 'eye-off-outline' : 'code-slash-outline'}
                    size={14}
                    color={COLORS.brand}
                  />
                  <Text style={styles.pillBtnText}>
                    {showRawPayload ? 'Hide QR Data' : 'View QR Data'}
                  </Text>
                </TouchableOpacity>
              </View>

              {showRawPayload ? (
                <View style={styles.payloadBox}>
                  <Text style={styles.payloadLabel}>Encoded QR Payload</Text>
                  <Text selectable style={styles.payloadText}>
                    {qrPayload}
                  </Text>
                </View>
              ) : null}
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

        <QRScannerModal
          visible={scannerOpen}
          expectedPassId={passId}
          expectedPayload={qrPayload}
          onClose={() => setScannerOpen(false)}
          onScannedValue={handleScannedValue}
        />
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
    marginBottom: 18,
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
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  passId: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 10,
    letterSpacing: 0.4,
  },
  scanHint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  passFooter: {
    width: '100%',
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  statusPillCheckedIn: {
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
  },
  inlineActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.brandSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  pillBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  payloadBox: {
    width: '100%',
    marginTop: 12,
    backgroundColor: COLORS.bgGrouped,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    padding: 10,
  },
  payloadLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  payloadText: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: COLORS.textPrimary,
    lineHeight: 16,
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
