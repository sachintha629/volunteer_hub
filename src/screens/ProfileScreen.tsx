import React from 'react';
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
import { RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { EARNED_BADGES } from '../data/mockVolunteerData';
import { StatMetricCard } from '../components/StatMetricCard';
import { AppButton } from '../components/AppButton';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { userProfile, stats } = useVolunteer();

  const handleSignOut = () => {
    Alert.alert('Settings & Sign Out', 'Do you want to return to Welcome screen?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => navigation.navigate('Welcome'),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Hero Card */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => navigation.navigate('ProfileSetup')}
            style={styles.heroCard}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{userProfile.initials}</Text>
            </View>
            <Text style={styles.name}>{userProfile.fullName}</Text>
            <Text style={styles.meta}>
              Verified {userProfile.role} • {userProfile.district.split(',')[0]} • SID #5
            </Text>
          </TouchableOpacity>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={styles.statFlex}
              onPress={() => navigation.navigate('VerifiedCertificate')}
            >
              <StatMetricCard
                value={`${stats.hoursLogged}h`}
                caption="Verified Hours"
                iconName="time-outline"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.statFlex}
              onPress={() =>
                navigation.navigate('MyActivities', { initialTab: 'Completed' })
              }
            >
              <StatMetricCard
                value={`${stats.eventsJoined}`}
                caption="Events Done"
                iconName="checkmark-done-outline"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.statFlex}
              onPress={() => navigation.navigate('VerifiedCertificate')}
            >
              <StatMetricCard
                value={`${stats.badgesWon}`}
                caption="Impact Badges"
                iconName="ribbon-outline"
              />
            </TouchableOpacity>
          </View>

          {/* Earned Impact Badges */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => navigation.navigate('VerifiedCertificate')}
            style={styles.card}
          >
            <Text style={styles.cardTitle}>Earned Impact Badges</Text>
            <View style={styles.badgesRow}>
              {EARNED_BADGES.map((badge) => (
                <View
                  key={badge.id}
                  style={[styles.badgeTile, { backgroundColor: badge.bgColor }]}
                >
                  <Text style={styles.badgeCode}>{badge.shortCode}</Text>
                  <Text style={styles.badgeLabel}>{badge.title}</Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>

          {/* Skills */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Verified Skills</Text>
            <View style={styles.skillsWrap}>
              {userProfile.skills.map((skill) => (
                <View key={skill} style={styles.skillChip}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>

          <AppButton
            testID="profile-certificate-btn"
            title="Download Verified Certificate (PDF)"
            iconName="ribbon-outline"
            onPress={() => navigation.navigate('VerifiedCertificate')}
            style={styles.btnSpace}
          />
          <AppButton
            title="Edit Skills & Availability"
            variant="secondary"
            iconName="create-outline"
            onPress={() => navigation.navigate('ProfileSetup')}
            style={styles.btnSpace}
          />
          <AppButton
            title="Settings & Sign Out"
            variant="secondary"
            iconName="log-out-outline"
            onPress={handleSignOut}
          />
        </ScrollView>

        <FloatingTabBar activeTab="Profile" />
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
    paddingTop: 12,
    paddingBottom: 104,
  },
  heroCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
    ...SHADOWS.card,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textInverse,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  meta: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statFlex: {
    flex: 1,
  },
  card: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: 16,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  badgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  badgeTile: {
    flex: 1,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: 'center',
  },
  badgeCode: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  badgeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    backgroundColor: COLORS.brandSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  skillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  btnSpace: {
    marginBottom: 10,
  },
});
