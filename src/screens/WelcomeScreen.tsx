import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../types/navigation';
import { AppButton } from '../components/AppButton';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

const HIGHLIGHTS: Array<{
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  target: 'Explore' | 'Notifications' | 'VerifiedCertificate';
}> = [
  {
    title: 'Discover Nearby Events',
    subtitle: 'Smart GPS map & skill-matched volunteering',
    icon: 'compass-outline',
    target: 'Explore',
  },
  {
    title: 'Community Support SOS',
    subtitle: 'Post or respond to urgent local assistance',
    icon: 'alert-circle-outline',
    target: 'Notifications',
  },
  {
    title: 'Verified Hours & Badges',
    subtitle: 'Downloadable NGO service e-certificates',
    icon: 'ribbon-outline',
    target: 'VerifiedCertificate',
  },
];

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Emblem Hero */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Home')}
            style={styles.heroBadge}
            accessibilityLabel="Open VolunteerHub Dashboard"
          >
            <View style={styles.heartCircle}>
              <Ionicons name="heart" size={44} color={COLORS.brand} />
              <View style={styles.checkOverlay}>
                <Ionicons name="checkmark" size={20} color={COLORS.textInverse} />
              </View>
            </View>
          </TouchableOpacity>

          <Text style={styles.brandTitle}>VolunteerHub</Text>
          <Text style={styles.brandTagline}>
            Connect. Help. Empower Sri Lanka.
          </Text>
          <Text style={styles.brandDescription}>
            Join local community initiatives, respond to urgent neighborhood
            support requests, and earn verified impact certificates.
          </Text>

          {/* Interactive Highlights Card */}
          <View style={styles.highlightsCard}>
            {HIGHLIGHTS.map((item, idx) => (
              <TouchableOpacity
                key={item.title}
                activeOpacity={0.78}
                onPress={() => navigation.navigate(item.target)}
                style={[
                  styles.highlightRow,
                  idx < HIGHLIGHTS.length - 1 && styles.highlightSpacing,
                ]}
              >
                <View style={styles.checkPill}>
                  <Ionicons name={item.icon} size={18} color={COLORS.brand} />
                </View>
                <View style={styles.highlightTextCol}>
                  <Text style={styles.highlightTitle}>{item.title}</Text>
                  <Text style={styles.highlightSubtitle}>{item.subtitle}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.scenarioCaption}>
            Scenario 5 • Volunteer Management & Community Support
          </Text>
        </ScrollView>

        {/* Bottom Dock CTAs */}
        <View style={styles.bottomDock}>
          <AppButton
            testID="welcome-get-started-btn"
            title="Get Started"
            onPress={() => navigation.navigate('Signup')}
            iconName="arrow-forward-circle-outline"
            style={styles.ctaSpacing}
          />
          <AppButton
            testID="welcome-login-btn"
            title="I Already Have an Account"
            variant="secondary"
            onPress={() => navigation.navigate('Login')}
            style={styles.ctaSpacing}
          />
          <TouchableOpacity
            testID="welcome-guest-btn"
            onPress={() => navigation.navigate('Home')}
            style={styles.guestLink}
          >
            <Text style={styles.guestLinkText}>Continue as Guest →</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgSurface,
  },
  container: {
    flex: 1,
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 42,
    paddingBottom: 20,
    alignItems: 'center',
  },
  heroBadge: {
    width: 128,
    height: 128,
    borderRadius: 28,
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1.5,
    borderColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
    ...SHADOWS.card,
  },
  heartCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOverlay: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.brandSoft,
  },
  brandTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.7,
    marginBottom: 6,
  },
  brandTagline: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.brand,
    marginBottom: 10,
    textAlign: 'center',
  },
  brandDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  highlightsCard: {
    width: '100%',
    backgroundColor: COLORS.bgGrouped,
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  highlightSpacing: {
    marginBottom: 16,
  },
  checkPill: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  highlightTextCol: {
    flex: 1,
    marginRight: 6,
  },
  highlightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  highlightSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  scenarioCaption: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 18,
    textAlign: 'center',
  },
  bottomDock: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 18,
    backgroundColor: COLORS.bgSurface,
  },
  ctaSpacing: {
    marginBottom: 10,
  },
  guestLink: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  guestLinkText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.brand,
  },
});
