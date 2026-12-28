import React from 'react';
import { View, Text, ScrollView, Alert, Share, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { AppButton } from '../components/AppButton';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'VerifiedCertificate'>;

export const VerifiedCertificateScreen: React.FC<Props> = ({ navigation }) => {
  const { userProfile, stats } = useVolunteer();

  const handleShareCertificate = async () => {
    const summary = `VolunteerHub Verified Service Certificate — ${userProfile.fullName} completed ${stats.hoursLogged}.0 Verified Hours (${stats.eventsJoined} events). Credential ID: VH-LK-2026-00865.`;
    try {
      await Share.share({ message: summary });
    } catch {
      Alert.alert('Certificate Ready', summary);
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
            title="Service Certificate"
            backLabel="Profile"
            onBack={() =>
              navigation.canGoBack()
                ? navigation.goBack()
                : navigation.navigate('Profile')
            }
          />

          <View style={styles.certCard}>
            <View style={styles.sealCircle}>
              <Ionicons name="ribbon" size={34} color={COLORS.brand} />
            </View>

            <Text style={styles.certEyebrow}>
              CERTIFICATE OF COMMUNITY SERVICE
            </Text>
            <Text style={styles.awardedTo}>Proudly Awarded To</Text>
            <Text style={styles.recipientName}>{userProfile.fullName}</Text>

            <Text style={styles.certBody}>
              In recognition of completing{' '}
              <Text style={styles.bold}>{stats.hoursLogged}.0 Verified Volunteer Hours</Text>{' '}
              across {stats.eventsJoined} community support, disaster relief, and
              environmental conservation programs in Sri Lanka.
            </Text>

            <View style={styles.metaBox}>
              <Text style={styles.credentialId}>
                Credential ID: VH-LK-2026-00865
              </Text>
              <Text style={styles.verifiers}>
                Verified by Green Earth & Red Cross Colombo
              </Text>
              <Text style={styles.issued}>Issued: December 2026</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomDock}>
          <AppButton
            title="Save PDF / Share Certificate"
            iconName="share-outline"
            onPress={handleShareCertificate}
            style={styles.btnSpace}
          />
          <AppButton
            title="View Completed Shifts (12)"
            variant="secondary"
            iconName="checkmark-done-outline"
            onPress={() =>
              navigation.navigate('MyActivities', { initialTab: 'Completed' })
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
  certCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.brand,
    paddingHorizontal: 22,
    paddingVertical: 26,
    alignItems: 'center',
    ...SHADOWS.floating,
  },
  sealCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.brandTint,
    borderWidth: 2,
    borderColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  certEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.brand,
    letterSpacing: 0.6,
    textAlign: 'center',
    marginBottom: 8,
  },
  awardedTo: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  recipientName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  certBody: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 18,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metaBox: {
    width: '100%',
    backgroundColor: COLORS.brandSoft,
    borderRadius: RADIUS.sm,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  credentialId: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.brand,
    marginBottom: 3,
  },
  verifiers: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  issued: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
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
