import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  FlatList,
  Switch,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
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
import { OPPORTUNITY_CATEGORIES } from '../data/mockVolunteerData';
import { StatMetricCard } from '../components/StatMetricCard';
import { OpportunityCard } from '../components/OpportunityCard';
import { AppButton } from '../components/AppButton';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export const HomeScreen: React.FC<Props> = ({ navigation, route }) => {
  const {
    userProfile,
    updateUserProfile,
    opportunities,
    toggleJoinOpportunity,
    unreadNotificationCount,
    stats,
  } = useVolunteer();

  const displayName = route.params?.userName ?? userProfile.fullName;
  const firstName = displayName.split(' ').pop() || 'Dilshan';
  const userRole = route.params?.userRole ?? userProfile.role;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<OpportunityCategory>('All');
  const [urgentOnlySwitch, setUrgentOnlySwitch] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [bannerFeedback, setBannerFeedback] = useState<string | null>(null);

  const urgentCount = useMemo(
    () => opportunities.filter((o) => o.isUrgent).length,
    [opportunities]
  );

  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesUrgent = !urgentOnlySwitch || item.isUrgent;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesUrgent && matchesQuery;
    });
  }, [opportunities, selectedCategory, urgentOnlySwitch, searchQuery]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setBannerFeedback('Community feed synced with latest Colombo NGO alerts.');
    }, 550);
  };

  const handleToggleJoin = (opportunity: VolunteerOpportunity) => {
    setProcessingId(opportunity.id);
    setTimeout(() => {
      const { joined } = toggleJoinOpportunity(opportunity.id);
      setProcessingId(null);

      const message = joined
        ? `Registered for "${opportunity.title}" (+${opportunity.creditHours} verified hours).`
        : `Cancelled registration for "${opportunity.title}".`;
      setBannerFeedback(message);
      Alert.alert(
        joined ? 'Shift Confirmed' : 'Shift Cancelled',
        message,
        [{ text: 'OK' }]
      );
    }, 350);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.mainContainer}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.brand}
            />
          }
        >
          {/* Greeting Header */}
          <View style={styles.headerRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Profile')}
              style={styles.greetingCol}
            >
              <Text style={styles.greetingTitle}>Good Morning, {firstName}</Text>
              <Text style={styles.greetingSub}>
                Colombo • {userRole} • {stats.impactLevel}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="home-notifications-btn"
              onPress={() => navigation.navigate('Notifications')}
              style={styles.iconCircle}
              accessibilityLabel="Open Notifications"
            >
              <Ionicons
                name="notifications-outline"
                size={20}
                color={COLORS.textPrimary}
              />
              {unreadNotificationCount > 0 ? (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>
                    {unreadNotificationCount}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          </View>

          {bannerFeedback ? (
            <View style={styles.feedbackBanner}>
              <Ionicons
                name="checkmark-done-circle"
                size={18}
                color={COLORS.brand}
              />
              <Text style={styles.feedbackText}>{bannerFeedback}</Text>
              <TouchableOpacity onPress={() => setBannerFeedback(null)}>
                <Ionicons name="close" size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
          ) : null}

          {/* Capsule Search TextInput */}
          <View style={styles.searchBar}>
            <Ionicons
              name="search-outline"
              size={18}
              color={COLORS.textSecondary}
            />
            <TextInput
              testID="home-search-input"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search events, NGOs, or help requests"
              placeholderTextColor={COLORS.textSecondary}
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Interactive Impact Stats Row */}
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={styles.statTouchable}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('VerifiedCertificate')}
            >
              <StatMetricCard
                value={`${stats.hoursLogged}h`}
                caption="Hours Logged"
                iconName="time-outline"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.statTouchable}
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate('MyActivities', { initialTab: 'Upcoming' })
              }
            >
              <StatMetricCard
                value={`${stats.eventsJoined}`}
                caption="Events Joined"
                iconName="calendar-outline"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.statTouchable}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Profile')}
            >
              <StatMetricCard
                value={`${stats.badgesWon}`}
                caption="Badges Won"
                iconName="ribbon-outline"
              />
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionsRow}>
            <AppButton
              testID="home-post-request-btn"
              title="+ Post Help Request"
              onPress={() =>
                navigation.navigate('PostHelpRequest', {
                  initialMode: 'request',
                })
              }
              style={styles.quickBtn}
            />
            <AppButton
              title={`Urgent SOS (${urgentCount})`}
              variant="urgentSoft"
              onPress={() => setUrgentOnlySwitch((prev) => !prev)}
              style={styles.quickBtn}
            />
          </View>

          {/* Emergency SOS Switch Controls */}
          <View style={styles.switchCard}>
            <View style={styles.switchItem}>
              <View style={styles.switchTextCol}>
                <Text style={styles.switchTitle}>
                  Emergency Community SOS Alerts
                </Text>
                <Text style={styles.switchSubtitle}>
                  Receive instant push alerts for nearby disaster & medical aid
                </Text>
              </View>
              <Switch
                testID="sos-push-switch"
                value={userProfile.sosAlertsEnabled}
                onValueChange={(val) => {
                  updateUserProfile({ sosAlertsEnabled: val });
                  setBannerFeedback(
                    val
                      ? 'Emergency SOS alerts enabled for Colombo District.'
                      : 'Emergency SOS alerts paused.'
                  );
                }}
                trackColor={{ false: COLORS.borderDefault, true: COLORS.success }}
                thumbColor={COLORS.bgSurface}
              />
            </View>

            <View style={styles.switchDivider} />

            <View style={styles.switchItem}>
              <View style={styles.switchTextCol}>
                <Text style={styles.switchTitle}>Filter Urgent SOS Needs Only</Text>
                <Text style={styles.switchSubtitle}>
                  Show high-priority community relief shifts
                </Text>
              </View>
              <Switch
                testID="urgent-filter-switch"
                value={urgentOnlySwitch}
                onValueChange={setUrgentOnlySwitch}
                trackColor={{ false: COLORS.borderDefault, true: COLORS.urgent }}
                thumbColor={COLORS.bgSurface}
              />
            </View>
          </View>

          {/* Recommended Opportunities Header + Horizontal FlatList */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended Opportunities</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Explore')}
              activeOpacity={0.75}
            >
              {isRefreshing ? (
                <ActivityIndicator size="small" color={COLORS.brand} />
              ) : (
                <Text style={styles.seeAllLabel}>See All →</Text>
              )}
            </TouchableOpacity>
          </View>

          <FlatList
            horizontal
            data={OPPORTUNITY_CATEGORIES}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item }) => {
              const active = selectedCategory === item;
              return (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedCategory(item)}
                  style={[
                    styles.categoryChip,
                    active && styles.categoryChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      active && styles.categoryChipTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />

          {/* Opportunity Feed */}
          {filteredOpportunities.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="leaf-outline"
                size={34}
                color={COLORS.textSecondary}
              />
              <Text style={styles.emptyTitle}>No matching opportunities</Text>
              <Text style={styles.emptySub}>
                Clear your search or toggle off Urgent SOS Only.
              </Text>
            </View>
          ) : (
            filteredOpportunities.map((opp) => (
              <OpportunityCard
                key={opp.id}
                item={opp}
                isProcessing={processingId === opp.id}
                onToggleJoin={handleToggleJoin}
                onInspectDetails={(selected) =>
                  navigation.navigate('OpportunityDetails', {
                    opportunityId: selected.id,
                  })
                }
              />
            ))
          )}
        </ScrollView>

        <FloatingTabBar activeTab="Home" />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgGrouped,
  },
  mainContainer: {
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  greetingCol: {
    flex: 1,
    marginRight: 10,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  greetingSub: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.brand,
    marginTop: 2,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.urgent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: COLORS.bgGrouped,
  },
  unreadBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textInverse,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.brandSoft,
    borderWidth: 1,
    borderColor: COLORS.brandTint,
    borderRadius: RADIUS.sm,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    gap: 8,
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.brandDark,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    marginBottom: 14,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    paddingVertical: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statTouchable: {
    flex: 1,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  quickBtn: {
    flex: 1,
    height: 42,
    paddingHorizontal: 10,
  },
  switchCard: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  switchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchTextCol: {
    flex: 1,
    marginRight: 10,
  },
  switchTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  switchSubtitle: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  switchDivider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginVertical: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  seeAllLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.brand,
  },
  categoryList: {
    paddingBottom: 12,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryChipTextActive: {
    color: COLORS.textInverse,
  },
  emptyState: {
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.md,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  emptySub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});
