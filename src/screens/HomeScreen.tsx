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
  Modal,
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
import {
  DEFAULT_USER_PROFILE,
  INITIAL_OPPORTUNITIES,
  INITIAL_USER_STATS,
  OPPORTUNITY_CATEGORIES,
} from '../data/mockVolunteerData';
import { StatMetricCard } from '../components/StatMetricCard';
import { OpportunityCard } from '../components/OpportunityCard';
import { PostRequestModal } from '../components/PostRequestModal';
import { AppButton } from '../components/AppButton';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export const HomeScreen: React.FC<Props> = ({ navigation, route }) => {
  const userName = route.params?.userName ?? DEFAULT_USER_PROFILE.fullName;
  const firstName = userName.split(' ').pop() || DEFAULT_USER_PROFILE.shortName;
  const userRole = route.params?.userRole ?? 'Volunteer';

  // State for major React Native components:
  // 1. ScrollView + RefreshControl
  // 2. TextInput (live search)
  // 3. FlatList (horizontal category filter list)
  // 4. Switch (Emergency SOS Alerts filter & push toggle)
  // 5. ActivityIndicator (async shift registration & sync)
  // 6. Alert + Banner feedback
  // 7. Modal (Post Help Request & Opportunity QR Pass Details)
  // 8. TouchableOpacity buttons & floating navigation bar
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<OpportunityCategory>('All');
  const [urgentOnlySwitch, setUrgentOnlySwitch] = useState(false);
  const [sosPushEnabled, setSosPushEnabled] = useState(true);
  const [opportunities, setOpportunities] =
    useState<VolunteerOpportunity[]>(INITIAL_OPPORTUNITIES);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<VolunteerOpportunity | null>(null);
  const [bannerFeedback, setBannerFeedback] = useState<string | null>(null);

  const stats = useMemo(() => {
    const extraJoined = opportunities.filter((o) => o.isJoined).length - 1;
    return {
      hoursLogged: INITIAL_USER_STATS.hoursLogged + Math.max(0, extraJoined * 4),
      eventsJoined: INITIAL_USER_STATS.eventsJoined + Math.max(0, extraJoined),
      badgesWon: INITIAL_USER_STATS.badgesWon,
    };
  }, [opportunities]);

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
    }, 600);
  };

  const handleToggleJoin = (opportunity: VolunteerOpportunity) => {
    setProcessingId(opportunity.id);
    setTimeout(() => {
      const joining = !opportunity.isJoined;
      setOpportunities((prev) =>
        prev.map((item) =>
          item.id === opportunity.id
            ? {
                ...item,
                isJoined: joining,
                joinedCount: joining
                  ? Math.min(item.totalSlots, item.joinedCount + 1)
                  : Math.max(0, item.joinedCount - 1),
              }
            : item
        )
      );
      setProcessingId(null);

      const message = joining
        ? `Registered for "${opportunity.title}" (+${opportunity.creditHours} verified hours).`
        : `Cancelled registration for "${opportunity.title}".`;
      setBannerFeedback(message);
      Alert.alert(
        joining ? 'Shift Confirmed' : 'Shift Cancelled',
        message,
        [{ text: 'OK' }]
      );
    }, 450);
  };

  const handleAddRequest = (newOpportunity: VolunteerOpportunity) => {
    setOpportunities((prev) => [newOpportunity, ...prev]);
    setIsPostModalOpen(false);
    const msg = `Published "${newOpportunity.title}" to community feed.`;
    setBannerFeedback(msg);
    Alert.alert('Request Published', msg, [{ text: 'Great' }]);
  };

  const handleNotificationBell = () => {
    const msg = `${urgentCount} urgent community SOS requests active near Colombo District.`;
    setBannerFeedback(msg);
    Alert.alert('Community Notifications', msg, [{ text: 'View Feed' }]);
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
          {/* Top Greeting Header */}
          <View style={styles.headerRow}>
            <View style={styles.greetingCol}>
              <Text style={styles.greetingTitle}>Good Morning, {firstName}</Text>
              <Text style={styles.greetingSub}>
                Colombo • {userRole} • Impact Level 4 Champion
              </Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                onPress={handleNotificationBell}
                style={styles.iconCircle}
                accessibilityLabel="Notifications"
              >
                <Ionicons
                  name="notifications-outline"
                  size={20}
                  color={COLORS.textPrimary}
                />
                <View style={styles.redDot} />
              </TouchableOpacity>

              <TouchableOpacity
                testID="home-signout-top"
                onPress={() => navigation.navigate('Login')}
                style={styles.iconCircle}
                accessibilityLabel="Sign Out to Login"
              >
                <Ionicons
                  name="log-out-outline"
                  size={20}
                  color={COLORS.urgent}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Live Feedback Banner */}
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

          {/* Component 1: Capsule Search TextInput */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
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

          {/* Verified Volunteer Impact Metrics */}
          <View style={styles.statsRow}>
            <StatMetricCard
              value={`${stats.hoursLogged}h`}
              caption="Hours Logged"
              iconName="time-outline"
            />
            <StatMetricCard
              value={`${stats.eventsJoined}`}
              caption="Events Joined"
              iconName="calendar-outline"
            />
            <StatMetricCard
              value={`${stats.badgesWon}`}
              caption="Badges Won"
              iconName="ribbon-outline"
            />
          </View>

          {/* Quick Action Buttons */}
          <View style={styles.quickActionsRow}>
            <AppButton
              testID="open-post-modal-btn"
              title="+ Post Help Request"
              onPress={() => setIsPostModalOpen(true)}
              style={styles.quickBtn}
            />
            <AppButton
              title={`Urgent SOS (${urgentCount})`}
              variant="urgentSoft"
              onPress={() => setUrgentOnlySwitch((prev) => !prev)}
              style={styles.quickBtn}
            />
          </View>

          {/* Component 2: Live Switch Controls Card */}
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
                value={sosPushEnabled}
                onValueChange={(val) => {
                  setSosPushEnabled(val);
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

          {/* Component 3: Horizontal FlatList for Category Filter Pills */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended Opportunities</Text>
            {isRefreshing ? (
              <ActivityIndicator size="small" color={COLORS.brand} />
            ) : (
              <Text style={styles.countLabel}>
                {filteredOpportunities.length} Active
              </Text>
            )}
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

          {/* Volunteer Opportunity Feed */}
          {filteredOpportunities.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="leaf-outline"
                size={34}
                color={COLORS.textSecondary}
              />
              <Text style={styles.emptyTitle}>No matching opportunities</Text>
              <Text style={styles.emptySub}>
                Try clearing your search filter or disabling Urgent SOS Only.
              </Text>
            </View>
          ) : (
            filteredOpportunities.map((opp) => (
              <OpportunityCard
                key={opp.id}
                item={opp}
                isProcessing={processingId === opp.id}
                onToggleJoin={handleToggleJoin}
                onInspectDetails={setSelectedOpportunity}
              />
            ))
          )}
        </ScrollView>

        {/* Floating iOS Capsule Bottom Navigation Bar linking all 3 screens */}
        <View style={styles.bottomDockWrap}>
          <View style={styles.floatingTabBar}>
            <TouchableOpacity
              style={[styles.tabItem, styles.tabItemActive]}
              onPress={() => {
                setSelectedCategory('All');
                setUrgentOnlySwitch(false);
              }}
            >
              <Ionicons name="home" size={18} color={COLORS.brand} />
              <Text style={[styles.tabLabel, styles.tabLabelActive]}>Home</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.tabItem}
              onPress={() => setIsPostModalOpen(true)}
            >
              <Ionicons
                name="add-circle-outline"
                size={19}
                color={COLORS.textSecondary}
              />
              <Text style={styles.tabLabel}>Post</Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="home-go-signup"
              style={styles.tabItem}
              onPress={() =>
                navigation.navigate('Signup', {
                  preselectedRole: 'Organization',
                })
              }
            >
              <Ionicons
                name="person-add-outline"
                size={18}
                color={COLORS.textSecondary}
              />
              <Text style={styles.tabLabel}>Signup</Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="home-go-login"
              style={styles.tabItem}
              onPress={() => navigation.navigate('Login')}
            >
              <Ionicons
                name="log-in-outline"
                size={19}
                color={COLORS.textSecondary}
              />
              <Text style={styles.tabLabel}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Modal 1: Post Community Help Request */}
        <PostRequestModal
          visible={isPostModalOpen}
          onClose={() => setIsPostModalOpen(false)}
          onSubmitRequest={handleAddRequest}
        />

        {/* Modal 2: Opportunity Details & QR Attendance Pass Preview */}
        <Modal
          visible={Boolean(selectedOpportunity)}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedOpportunity(null)}
        >
          <View style={styles.detailOverlay}>
            <View style={styles.detailCard}>
              {selectedOpportunity ? (
                <>
                  <View style={styles.detailHeader}>
                    <Text style={styles.detailBadge}>
                      {selectedOpportunity.category} • +
                      {selectedOpportunity.creditHours} Verified Hours
                    </Text>
                    <TouchableOpacity
                      onPress={() => setSelectedOpportunity(null)}
                    >
                      <Ionicons
                        name="close-circle"
                        size={24}
                        color={COLORS.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.detailTitle}>
                    {selectedOpportunity.title}
                  </Text>
                  <Text style={styles.detailOrg}>
                    Hosted by {selectedOpportunity.organizer}
                  </Text>
                  <Text style={styles.detailMeta}>
                    {selectedOpportunity.dateLabel} •{' '}
                    {selectedOpportunity.location}
                  </Text>
                  <Text style={styles.detailDesc}>
                    {selectedOpportunity.description}
                  </Text>

                  <AppButton
                    title={
                      selectedOpportunity.isJoined
                        ? 'Cancel Shift Registration'
                        : 'Confirm & Join Opportunity'
                    }
                    variant={
                      selectedOpportunity.isJoined ? 'secondary' : 'primary'
                    }
                    onPress={() => {
                      const target = selectedOpportunity;
                      setSelectedOpportunity(null);
                      handleToggleJoin(target);
                    }}
                  />
                </>
              ) : null}
            </View>
          </View>
        </Modal>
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
    fontSize: 21,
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  redDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.urgent,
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
  countLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  categoryList: {
    paddingBottom: 12,
    gap: 8,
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
  bottomDockWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 12,
  },
  floatingTabBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.pill,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    ...SHADOWS.floating,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  tabItemActive: {
    backgroundColor: COLORS.brandSoft,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tabLabelActive: {
    color: COLORS.brand,
    fontWeight: '700',
  },
  detailOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  detailCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.lg,
    padding: 22,
    ...SHADOWS.floating,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
  detailTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  detailOrg: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  detailMeta: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  detailDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textPrimary,
    marginBottom: 18,
  },
});
