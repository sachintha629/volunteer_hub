import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { OpportunityCategory, RootStackParamList } from '../types/navigation';
import { useVolunteer } from '../context/VolunteerContext';
import { OPPORTUNITY_CATEGORIES } from '../data/mockVolunteerData';
import { OpportunityCard } from '../components/OpportunityCard';
import { FloatingTabBar } from '../components/FloatingTabBar';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Explore'>;

export const ExploreScreen: React.FC<Props> = ({ navigation, route }) => {
  const { opportunities, toggleJoinOpportunity } = useVolunteer();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<OpportunityCategory>(
    route.params?.initialCategory ?? 'All'
  );
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedPinId, setSelectedPinId] = useState<string>(
    opportunities[0]?.id ?? 'opp-1'
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return opportunities.filter((item) => {
      const catMatch =
        selectedCategory === 'All' || item.category === selectedCategory;
      const qMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [opportunities, selectedCategory, searchQuery]);

  const selectedPinOpp =
    filtered.find((o) => o.id === selectedPinId) ||
    filtered[0] ||
    opportunities[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader title="Explore Causes" />

          {/* Search Pill */}
          <View style={styles.searchBar}>
            <Ionicons
              name="search-outline"
              size={18}
              color={COLORS.textSecondary}
            />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by skill, district, or cause"
              placeholderTextColor={COLORS.textSecondary}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* List / Map Segmented Toggle */}
          <View style={styles.segmented}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setViewMode('list')}
              style={[
                styles.segmentBtn,
                viewMode === 'list' && styles.segmentBtnActive,
              ]}
            >
              <Ionicons
                name="list-outline"
                size={15}
                color={
                  viewMode === 'list'
                    ? COLORS.textPrimary
                    : COLORS.textSecondary
                }
              />
              <Text
                style={[
                  styles.segmentText,
                  viewMode === 'list' && styles.segmentTextActive,
                ]}
              >
                List View
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setViewMode('map')}
              style={[
                styles.segmentBtn,
                viewMode === 'map' && styles.segmentBtnActive,
              ]}
            >
              <Ionicons
                name="map-outline"
                size={15}
                color={
                  viewMode === 'map' ? COLORS.textPrimary : COLORS.textSecondary
                }
              />
              <Text
                style={[
                  styles.segmentText,
                  viewMode === 'map' && styles.segmentTextActive,
                ]}
              >
                Interactive Map
              </Text>
            </TouchableOpacity>
          </View>

          {/* Category Filter Chips */}
          <FlatList
            horizontal
            data={OPPORTUNITY_CATEGORIES}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            renderItem={({ item }) => {
              const active = selectedCategory === item;
              return (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedCategory(item)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />

          {/* Interactive Colombo Live Impact Map */}
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() =>
              selectedPinOpp &&
              navigation.navigate('OpportunityDetails', {
                opportunityId: selectedPinOpp.id,
              })
            }
            style={[styles.mapCard, viewMode === 'map' && styles.mapCardTall]}
          >
            <View style={styles.mapHeader}>
              <Text style={styles.mapTitle}>Colombo Live Impact Map</Text>
              <View style={styles.pinsBadge}>
                <Text style={styles.pinsBadgeText}>
                  {filtered.length} Active Pins
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.mapCanvas,
                viewMode === 'map' && styles.mapCanvasTall,
              ]}
            >
              {/* Stylized Street Grid Lines */}
              <View style={[styles.roadH, { top: '32%' }]} />
              <View style={[styles.roadH, { top: '68%' }]} />
              <View style={[styles.roadV, { left: '25%' }]} />
              <View style={[styles.roadV, { left: '58%' }]} />
              <View style={[styles.roadV, { left: '80%' }]} />

              {filtered.map((opp, index) => {
                const coords = opp.mapCoords ?? {
                  xPercent: 20 + ((index * 17) % 60),
                  yPercent: 25 + ((index * 23) % 50),
                  color: opp.isUrgent ? COLORS.urgent : COLORS.brand,
                };
                const isSelected = selectedPinOpp?.id === opp.id;
                return (
                  <TouchableOpacity
                    key={opp.id}
                    activeOpacity={0.85}
                    onPress={(e) => {
                      e.stopPropagation();
                      setSelectedPinId(opp.id);
                    }}
                    style={[
                      styles.mapPin,
                      {
                        left: `${coords.xPercent}%`,
                        top: `${coords.yPercent}%`,
                        backgroundColor: coords.color,
                        transform: [{ scale: isSelected ? 1.25 : 1 }],
                      },
                    ]}
                  >
                    <View style={styles.mapPinCore} />
                  </TouchableOpacity>
                );
              })}
            </View>

            {selectedPinOpp ? (
              <View style={styles.selectedPinFooter}>
                <Ionicons
                  name="location"
                  size={15}
                  color={COLORS.brand}
                />
                <Text style={styles.selectedPinText} numberOfLines={1}>
                  {selectedPinOpp.title} • {selectedPinOpp.distanceLabel || 'Colombo'}
                </Text>
                <Text style={styles.openLink}>Open →</Text>
              </View>
            ) : null}
          </TouchableOpacity>

          {/* Filtered Opportunity Cards */}
          {filtered.map((opp) => (
            <OpportunityCard
              key={opp.id}
              item={opp}
              onInspectDetails={(item) =>
                navigation.navigate('OpportunityDetails', {
                  opportunityId: item.id,
                })
              }
              onToggleJoin={(item) => {
                const { joined } = toggleJoinOpportunity(item.id);
                Alert.alert(
                  joined ? 'Shift Confirmed' : 'Shift Cancelled',
                  `${joined ? 'Joined' : 'Removed'} "${item.title}".`
                );
              }}
            />
          ))}
        </ScrollView>

        <FloatingTabBar activeTab="Explore" />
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    backgroundColor: COLORS.bgSurface,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 14,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSubtle,
    borderRadius: RADIUS.sm,
    padding: 4,
    marginBottom: 12,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 34,
    borderRadius: 9,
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
  filterRow: {
    paddingBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bgSurface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  filterChipTextActive: {
    color: COLORS.textInverse,
  },
  mapCard: {
    backgroundColor: COLORS.brandSoft,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.brand,
    padding: 14,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  mapCardTall: {
    marginBottom: 16,
  },
  mapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  mapTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.brand,
  },
  pinsBadge: {
    backgroundColor: COLORS.bgSurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  pinsBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  mapCanvas: {
    height: 98,
    borderRadius: 12,
    backgroundColor: COLORS.brandTint,
    overflow: 'hidden',
    position: 'relative',
  },
  mapCanvasTall: {
    height: 196,
  },
  roadH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  roadV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  mapPin: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    marginLeft: -11,
    marginTop: -11,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  mapPinCore: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.bgSurface,
  },
  selectedPinFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  selectedPinText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  openLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.brand,
  },
});
