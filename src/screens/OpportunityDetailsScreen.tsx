import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  Share,
  Linking,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import {
  buildOpenStreetMapUrl,
  resolveSriLankaCoordinates,
} from '../utils/geo';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'OpportunityDetails'>;

export const OpportunityDetailsScreen: React.FC<Props> = ({
  navigation,
  route,
}) => {
  const { getOpportunityById, toggleJoinOpportunity, chatThreads } =
    useVolunteer();
  const opp = getOpportunityById(route.params?.opportunityId);
  const [isProcessing, setIsProcessing] = useState(false);

  const percentFull = Math.round(
    (opp.joinedCount / Math.max(1, opp.totalSlots)) * 100
  );

  const linkedThread =
    chatThreads.find((t) => t.linkedOpportunityId === opp.id) || chatThreads[0];

  const handleJoinAction = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const { joined } = toggleJoinOpportunity(opp.id);
      setIsProcessing(false);
      if (joined) {
        Alert.alert(
          'Registration Confirmed',
          `You joined "${opp.title}" (+${opp.creditHours} hours). Opening your QR Attendance Pass!`,
          [
            {
              text: 'View QR Pass',
              onPress: () =>
                navigation.navigate('QRAttendancePass', {
                  opportunityId: opp.id,
                }),
            },
          ]
        );
        navigation.navigate('QRAttendancePass', { opportunityId: opp.id });
      } else {
        Alert.alert(
          'Registration Cancelled',
          `You have left "${opp.title}".`
        );
      }
    }, 350);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join me at ${opp.title} (${opp.dateLabel} • ${opp.location}) via VolunteerHub!`,
      });
    } catch {
      Alert.alert('Share Event', `${opp.title} link copied to clipboard.`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            title={opp.title}
            backLabel="Back"
            onBack={() =>
              navigation.canGoBack()
                ? navigation.goBack()
                : navigation.navigate('Explore')
            }
            rightActionLabel="Share"
            onRightAction={handleShare}
          />

          {/* Verified Hero Banner */}
          <View
            style={[
              styles.heroBanner,
              opp.isUrgent && { backgroundColor: COLORS.urgent },
            ]}
          >
            <View style={styles.verifiedPill}>
              <Ionicons
                name="shield-checkmark"
                size={14}
                color={opp.isUrgent ? COLORS.urgent : COLORS.brand}
              />
              <Text
                style={[
                  styles.verifiedPillText,
                  opp.isUrgent && { color: COLORS.urgent },
                ]}
              >
                Verified NGO • {opp.creditHours} Service Hours
              </Text>
            </View>

            <View>
              <Text style={styles.bannerTitle}>
                {opp.subtitle || opp.category}
              </Text>
              <Text style={styles.bannerHost}>Hosted by {opp.organizer}</Text>
            </View>
          </View>

          {/* Logistics Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.brand} />
              <Text style={styles.infoText}>
                <Text style={styles.infoBold}>Date & Time: </Text>
                {opp.fullDateLabel || opp.dateLabel}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color={COLORS.brand} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoText}>
                  <Text style={styles.infoBold}>Meeting Point: </Text>
                  {opp.meetingPoint || opp.location}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.osmLinkRow}
                  onPress={() => {
                    const c =
                      opp.coordinates ??
                      resolveSriLankaCoordinates(opp.location);
                    Linking.openURL(
                      buildOpenStreetMapUrl(c.latitude, c.longitude, 16)
                    );
                  }}
                >
                  <Ionicons name="map-outline" size={13} color={COLORS.brand} />
                  <Text style={styles.osmLinkText}>
                    Open in OpenStreetMap ↗
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.infoRow, { marginBottom: 0 }]}>
              <Ionicons name="people-outline" size={18} color={COLORS.brand} />
              <Text style={[styles.infoText, { color: COLORS.brand, fontWeight: '700' }]}>
                Slots Registered: {opp.joinedCount} / {opp.totalSlots} Volunteers ({percentFull}% Full)
              </Text>
            </View>
          </View>

          {/* About Card */}
          <View style={styles.infoCard}>
            <Text style={styles.cardHeading}>About This Opportunity</Text>
            <Text style={styles.cardBody}>{opp.description}</Text>

            <Text style={styles.skillsLabel}>
              Skills Helpful:{' '}
              {(opp.skillsNeeded || ['Teamwork', 'Community Support']).join(
                ' • '
              )}
            </Text>
          </View>

          <AppButton
            title="Message Event Coordinator"
            variant="secondary"
            iconName="chatbubble-ellipses-outline"
            onPress={() =>
              navigation.navigate('ChatConversation', {
                threadId: linkedThread.id,
              })
            }
            style={styles.secondaryAction}
          />

          {opp.isJoined ? (
            <AppButton
              title="Open QR Attendance Pass"
              variant="secondary"
              iconName="qr-code-outline"
              onPress={() =>
                navigation.navigate('QRAttendancePass', {
                  opportunityId: opp.id,
                })
              }
            />
          ) : null}
        </ScrollView>

        <View style={styles.bottomDock}>
          <AppButton
            testID="details-join-btn"
            title={
              opp.isJoined
                ? 'Cancel Registration'
                : 'Join Opportunity Now'
            }
            variant={opp.isJoined ? 'urgentSoft' : 'primary'}
            loading={isProcessing}
            iconName={
              opp.isJoined ? 'close-circle-outline' : 'checkmark-circle-outline'
            }
            onPress={handleJoinAction}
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
  heroBanner: {
    minHeight: 148,
    backgroundColor: COLORS.brand,
    borderRadius: RADIUS.lg,
    padding: 18,
    justifyContent: 'space-between',
    marginBottom: 14,
    ...SHADOWS.card,
  },
  verifiedPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.bgSurface,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  verifiedPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.brand,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textInverse,
    marginBottom: 3,
  },
  bannerHost: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  infoCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  infoBold: {
    fontWeight: '700',
  },
  osmLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  osmLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
    marginBottom: 12,
  },
  skillsLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  secondaryAction: {
    marginBottom: 10,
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
